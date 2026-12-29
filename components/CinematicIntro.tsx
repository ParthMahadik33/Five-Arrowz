"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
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
  const [needsGesture, setNeedsGesture] = useState(false);

  const fadeOutAudio = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.volume === 0) return;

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

  const playWithSound = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setNeedsGesture(false);
        })
        .catch(() => {
          setNeedsGesture(true);
          notifyPreloadNext();
        });
    }
  }, [notifyPreloadNext]);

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

    // Pick the 9:16 mobile asset on portrait/mobile viewports and 16:9 on desktop/landscape
    // so each device downloads only its own aspect-ratio video.
    const video = videoRef.current;
    if (video) {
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
    }

    // Always play with sound on — never fall back to muted playback.
    // If the browser blocks unmuted autoplay on a fresh cold load, wait on the
    // opening frame and start immediately with full sound on the first gesture.
    playWithSound();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (volumeFadeRafRef.current !== null) {
        window.cancelAnimationFrame(volumeFadeRafRef.current);
      }
    };
  }, [onRevealStart, triggerReveal, playWithSound]);

  // When browser autoplay policy requires a user gesture for audio, start on any tap/key
  useEffect(() => {
    if (!needsGesture || fadingOut) return;

    const startOnGesture = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-intro-skip]")) return;
      playWithSound();
    };

    window.addEventListener("pointerdown", startOnGesture);
    window.addEventListener("keydown", startOnGesture);

    return () => {
      window.removeEventListener("pointerdown", startOnGesture);
      window.removeEventListener("keydown", startOnGesture);
    };
  }, [needsGesture, fadingOut, playWithSound]);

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
      } ${needsGesture ? "cursor-pointer" : ""}`}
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

      {/* Shown only if browser policy blocks unmuted autoplay on a fresh cold load */}
      {needsGesture && !fadingOut && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#1B130E]/28 px-6 text-center">
          <button
            type="button"
            onClick={playWithSound}
            aria-label="Play Five Arrowz Hotel opening film with sound"
            className="group inline-flex flex-col items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-[#FAF2E8] cursor-pointer"
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#FAF2E8]/60 bg-[#2B1B12]/70 backdrop-blur-sm text-[#FAF2E8] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#2B1B12]/90 group-hover:border-[#FAF2E8]">
              <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
            </span>
            <span className="font-sans text-xs font-medium tracking-[0.22em] uppercase text-[#FAF2E8] drop-shadow-sm">
              Tap Anywhere to Begin
            </span>
          </button>
        </div>
      )}

      {/* Subtle bottom vignette so Skip Intro stays legible over bright clouds or dark map */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            "linear-gradient(180deg, rgba(27, 19, 14, 0) 0%, rgba(27, 19, 14, 0.52) 100%)",
        }}
      />

      {/* Subtle, refined Skip Intro action */}
      <div className="absolute right-5 bottom-6 sm:right-8 sm:bottom-8 z-10 flex items-center pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          data-intro-skip="true"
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
