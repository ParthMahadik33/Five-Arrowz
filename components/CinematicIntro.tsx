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
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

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

  const enableSound = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    setIsMuted(false);
    setSoundBlockedByBrowser(false);
    if (video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const toggleMute = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const video = videoRef.current;
      if (!video) return;
      if (video.muted) {
        enableSound();
      } else {
        video.muted = true;
        setIsMuted(true);
        setSoundBlockedByBrowser(false);
      }
    },
    [enableSound]
  );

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

    // Attempt unmuted autoplay first; if browser policy blocks unmuted autoplay on
    // a cold load without user gesture, fall back to muted playback and unmute on first interaction.
    const video = videoRef.current;
    let fallbackTimer: number | undefined;

    if (video) {
      video.muted = false;
      video.defaultMuted = false;
      video.volume = 1;

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser blocked autoplay with audio — keep intro playing smoothly
          // while offering one-tap sound unlock.
          video.muted = true;
          setIsMuted(true);
          setSoundBlockedByBrowser(true);

          const mutedPromise = video.play();
          if (mutedPromise && typeof mutedPromise.catch === "function") {
            mutedPromise.catch(() => {
              setAutoplayBlocked(true);
              notifyPreloadNext();
              // Ensure visitor is never trapped if autoplay is completely disabled
              fallbackTimer = window.setTimeout(() => {
                triggerReveal();
              }, 2600);
            });
          }
        });
      }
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

  // If browser blocked unmuted autoplay, unlock sound on the first user interaction
  useEffect(() => {
    if (!soundBlockedByBrowser || fadingOut) return;

    const unlock = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-intro-control]")) {
        return;
      }
      enableSound();
    };

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [soundBlockedByBrowser, fadingOut, enableSound]);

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
      }`}
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO_CONFIG.src}
        poster={INTRO_VIDEO_CONFIG.poster}
        autoPlay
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

      {/* Subtle, refined audio toggle & Skip Intro actions */}
      <div className="absolute right-5 bottom-6 sm:right-8 sm:bottom-8 z-10 flex items-center gap-2.5 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          data-intro-control="mute"
          onClick={toggleMute}
          aria-label={isMuted ? "Unmute intro video" : "Mute intro video"}
          className="inline-flex items-center gap-2 rounded-[5px] border border-[#FAF2E8]/35 bg-[#2B1B12]/65 backdrop-blur-sm px-3 py-2 font-sans text-xs font-medium tracking-[0.12em] uppercase text-[#FAF2E8] transition-colors duration-250 hover:bg-[#2B1B12]/90 hover:border-[#FAF2E8]/65 focus-visible:outline-2 focus-visible:outline-[#FAF2E8] cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {soundBlockedByBrowser && <span>Tap for Sound</span>}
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
          <span>{autoplayBlocked ? "Enter Hotel" : "Skip Intro"}</span>
        </button>
      </div>
    </div>
  );
}
