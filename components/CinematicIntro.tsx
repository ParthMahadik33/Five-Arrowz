"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { INTRO_VIDEO_CONFIG } from "@/lib/hero-video-manifest";

interface CinematicIntroProps {
  /** Fired right as the intro begins fading out so Stage 2 (homepage + hero video) starts smoothly */
  onRevealStart: () => void;
  /** Fired once the intro has begun playing so the first hero background clip can begin preloading */
  onPreloadNext?: () => void;
}

export function CinematicIntro({
  onRevealStart,
  onPreloadNext,
}: CinematicIntroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const completedRef = useRef(false);
  const preloadedNextRef = useRef(false);
  const volumeFadeRafRef = useRef<number | null>(null);

  const [mounted, setMounted] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [soundBlockedByBrowser, setSoundBlockedByBrowser] = useState(false);

  const fadeOutAudio = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.muted || video.volume === 0) return;

    const startVolume = video.volume;
    const duration = Math.min(500, INTRO_VIDEO_CONFIG.fadeOutMs);
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      video.volume = Math.max(0, startVolume * (1 - progress));
      if (progress < 1) {
        volumeFadeRafRef.current = window.requestAnimationFrame(step);
      } else {
        video.pause();
      }
    };

    volumeFadeRafRef.current = window.requestAnimationFrame(step);
  }, []);

  const triggerReveal = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    fadeOutAudio();
    setFadingOut(true);
    onRevealStart();

    window.setTimeout(() => {
      const video = videoRef.current;
      if (video) {
        video.pause();
      }
      setMounted(false);
    }, INTRO_VIDEO_CONFIG.fadeOutMs);
  }, [onRevealStart, fadeOutAudio]);

  const notifyPreloadNext = useCallback(() => {
    if (preloadedNextRef.current) return;
    preloadedNextRef.current = true;
    onPreloadNext?.();
  }, [onPreloadNext]);

  const unmuteIntro = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    // Calling play() inside the user gesture guarantees iOS Safari & Chrome keep playing with audio
    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
    setIsMuted(false);
    setSoundBlockedByBrowser(false);
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted) {
      unmuteIntro();
    } else {
      video.muted = true;
      setIsMuted(true);
      setSoundBlockedByBrowser(false);
    }
  }, [unmuteIntro]);

  // Respect prefers-reduced-motion: skip Stage 1 immediately on mount
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      completedRef.current = true;
      setMounted(false);
      onRevealStart();
      return;
    }

    // Lock body scroll only while the full-screen intro is actively covering the viewport
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        triggerReveal();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const video = videoRef.current;
    let fallbackTimer: number | undefined;

    if (video) {
      // Pick the 9:16 mobile asset on portrait/mobile viewports and 16:9 on desktop/landscape
      // so each device downloads only its own aspect-ratio video.
      const useMobileVideo = window.matchMedia(
        INTRO_VIDEO_CONFIG.mobileMediaQuery
      ).matches;
      video.poster = useMobileVideo
        ? INTRO_VIDEO_CONFIG.mobilePoster
        : INTRO_VIDEO_CONFIG.poster;
      video.src = useMobileVideo
        ? INTRO_VIDEO_CONFIG.mobileSrc
        : INTRO_VIDEO_CONFIG.src;
      video.load();

      // Auto-begin with sound ON by default.
      // Only fall back to muted playback if the browser throws NotAllowedError
      // (browser autoplay-with-sound policy on a fresh visit without gesture).
      const startUnmuted = () => {
        video.muted = false;
        video.defaultMuted = false;
        video.volume = 1;

        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise
            .then(() => {
              setIsMuted(false);
              setSoundBlockedByBrowser(false);
            })
            .catch((err: unknown) => {
              const errName =
                err instanceof DOMException
                  ? err.name
                  : (err as { name?: string } | null)?.name;

              // If interrupted during media load, retry unmuted once media is ready
              if (errName === "AbortError") {
                const onCanPlay = () => {
                  video.removeEventListener("canplay", onCanPlay);
                  startUnmuted();
                };
                video.addEventListener("canplay", onCanPlay, { once: true });
                return;
              }

              // Browser blocked unmuted autoplay (NotAllowedError):
              // Auto-begin immediately and unlock sound on the first tap/click/key.
              video.muted = true;
              setIsMuted(true);
              setSoundBlockedByBrowser(true);

              const mutedPromise = video.play();
              if (mutedPromise && typeof mutedPromise.catch === "function") {
                mutedPromise.catch(() => {
                  notifyPreloadNext();
                  fallbackTimer = window.setTimeout(() => {
                    triggerReveal();
                  }, 2600);
                });
              }
            });
        }
      };

      startUnmuted();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      if (volumeFadeRafRef.current !== null) {
        window.cancelAnimationFrame(volumeFadeRafRef.current);
      }
    };
  }, [onRevealStart, triggerReveal, notifyPreloadNext]);

  // When browser policy muted initial playback, unmute immediately on any tap, click, or key
  useEffect(() => {
    if (!soundBlockedByBrowser || fadingOut) return;

    const handleGesture = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-intro-control]")) return;
      unmuteIntro();
    };

    window.addEventListener("click", handleGesture, true);
    window.addEventListener("touchend", handleGesture, true);
    window.addEventListener("keydown", handleGesture, true);

    return () => {
      window.removeEventListener("click", handleGesture, true);
      window.removeEventListener("touchend", handleGesture, true);
      window.removeEventListener("keydown", handleGesture, true);
    };
  }, [soundBlockedByBrowser, fadingOut, unmuteIntro]);

  // Release body scroll immediately when fade-out starts
  useEffect(() => {
    if (fadingOut) {
      document.body.style.overflow = "";
    }
  }, [fadingOut]);

  if (!mounted) return null;

  return (
    <div
      role="region"
      aria-label="Five Arrowz Hotel Arrival Introduction"
      style={{
        transitionDuration: `${INTRO_VIDEO_CONFIG.fadeOutMs}ms`,
      }}
      className={`fixed inset-0 z-50 h-[100svh] w-full overflow-hidden bg-[#1B130E] transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      } ${soundBlockedByBrowser ? "cursor-pointer" : ""}`}
    >
      <video
        ref={videoRef}
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onPlaying={notifyPreloadNext}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (
            Number.isFinite(el.duration) &&
            el.duration > 0 &&
            el.duration - el.currentTime <= INTRO_VIDEO_CONFIG.revealLeadSec
          ) {
            triggerReveal();
          }
        }}
        onEnded={triggerReveal}
        onError={triggerReveal}
        className="h-full w-full object-cover object-center"
      />

      {/* Subtle bottom vignette so controls stay legible over bright clouds or dark map */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            "linear-gradient(180deg, rgba(27, 19, 14, 0) 0%, rgba(27, 19, 14, 0.52) 100%)",
        }}
      />

      {/* Subtle bottom-right controls: Mute / Unmute toggle + Skip Intro */}
      <div className="absolute right-5 bottom-6 sm:right-8 sm:bottom-8 z-10 flex items-center gap-2.5 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          data-intro-control="sound"
          onClick={(e) => {
            e.stopPropagation();
            toggleMute();
          }}
          aria-label={isMuted ? "Unmute opening video" : "Mute opening video"}
          className="inline-flex items-center gap-2 rounded-[5px] border border-[#FAF2E8]/45 bg-[#2B1B12]/75 backdrop-blur-sm px-3.5 py-2 font-sans text-xs font-medium tracking-[0.12em] uppercase text-[#FAF2E8] transition-colors duration-250 hover:bg-[#2B1B12]/95 hover:border-[#FAF2E8]/75 focus-visible:outline-2 focus-visible:outline-[#FAF2E8] cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unmute</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mute</span>
            </>
          )}
        </button>

        <button
          type="button"
          data-intro-control="skip"
          onClick={(e) => {
            e.stopPropagation();
            triggerReveal();
          }}
          className="inline-flex items-center gap-2 rounded-[5px] border border-[#FAF2E8]/35 bg-[#2B1B12]/65 backdrop-blur-sm px-4 py-2 font-sans text-xs font-medium tracking-[0.12em] uppercase text-[#FAF2E8] transition-colors duration-250 hover:bg-[#2B1B12]/90 hover:border-[#FAF2E8]/65 focus-visible:outline-2 focus-visible:outline-[#FAF2E8] cursor-pointer"
        >
          <span>Skip Intro</span>
        </button>
      </div>
    </div>
  );
}
