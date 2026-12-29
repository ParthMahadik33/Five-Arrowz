"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  getActiveHeroVideoClips,
  HERO_SEQUENCE_SETTINGS,
} from "@/lib/hero-video-manifest";

interface HeroVideoSequenceProps {
  /** Begin sequential playback once Stage 1 intro begins fading out */
  started: boolean;
  /** Begin preloading the first active clip while Stage 1 intro is playing */
  preloadFirst: boolean;
}

/**
 * Sequential hotel background video renderer (Reception -> Corridor -> Room).
 *
 * - Plays enabled clips in exact manifest order with smooth opacity crossfades
 *   (starts the next clip before the current one ends to eliminate black frames).
 * - Holds cleanly on the final frame of the Room clip after the sequence finishes.
 * - Preloads strictly the active clip and the immediate next clip (no simultaneous
 *   download spikes).
 * - Falls back cleanly to a real hotel room photograph on reduced-motion or load errors.
 */
export function HeroVideoSequence({
  started,
  preloadFirst,
}: HeroVideoSequenceProps) {
  const clips = useMemo(() => getActiveHeroVideoClips(), []);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const advancingFromRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>(
    {}
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const allFailed =
    clips.length === 0 ||
    clips.every((_, idx) => Boolean(failedIndices[idx]));

  const playClipAt = useCallback((index: number) => {
    const el = videoRefs.current[index];
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setFailedIndices((prev) => ({ ...prev, [index]: true }));
      });
    }
  }, []);

  const advanceToNextClip = useCallback(
    (fromIndex: number) => {
      if (advancingFromRef.current === fromIndex) return;

      const nextIndex = fromIndex + 1;
      if (nextIndex < clips.length) {
        // Find next non-failed clip
        let candidate = nextIndex;
        while (candidate < clips.length && failedIndices[candidate]) {
          candidate++;
        }
        if (candidate < clips.length) {
          advancingFromRef.current = fromIndex;
          const nextEl = videoRefs.current[candidate];
          if (nextEl) {
            try {
              nextEl.currentTime = 0;
            } catch {
              // Ignore if metadata not yet seekable
            }
          }
          setActiveIndex(candidate);
          playClipAt(candidate);
          return;
        }
      }

      if (HERO_SEQUENCE_SETTINGS.loopSequence && clips.length > 0) {
        advancingFromRef.current = fromIndex;
        const firstEl = videoRefs.current[0];
        if (firstEl) {
          try {
            firstEl.currentTime = 0;
          } catch {
            // Ignore
          }
        }
        setActiveIndex(0);
        playClipAt(0);
      }
      // Otherwise: hold cleanly on the final frame of the last clip (Room)
    },
    [clips.length, failedIndices, playClipAt]
  );

  // Start clip #0 as soon as Stage 2 reveal begins
  useEffect(() => {
    if (!started || reducedMotion || allFailed) return;
    advancingFromRef.current = null;
    playClipAt(activeIndex);
  }, [started, reducedMotion, allFailed, activeIndex, playClipAt]);

  // If the currently active clip errors out, gracefully step forward
  const handleClipError = useCallback(
    (index: number) => {
      setFailedIndices((prev) => ({ ...prev, [index]: true }));
      if (index === activeIndex) {
        advanceToNextClip(index);
      }
    },
    [activeIndex, advanceToNextClip]
  );

  // Pause & cleanup on unmount
  useEffect(() => {
    const refsSnapshot = videoRefs.current;
    return () => {
      for (const el of refsSnapshot) {
        if (el) {
          el.pause();
        }
      }
    };
  }, []);

  // Reduced motion or all videos unavailable -> show real hotel room photograph cleanly
  if (reducedMotion || allFailed) {
    return (
      <Image
        src={HERO_SEQUENCE_SETTINGS.fallbackImage}
        alt="Five Arrowz Hotel guest bedroom with charcoal upholstered headboard, warm walnut panelling, crisp white linens, and glowing halo bedside sconces"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 75vw"
        className="object-cover object-[56%_44%] lg:object-[50%_48%]"
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-mist">
      {/* Real hotel photograph always underneath so transitions never show black frames */}
      <Image
        src={clips[activeIndex]?.poster || HERO_SEQUENCE_SETTINGS.fallbackImage}
        alt={clips[activeIndex]?.label || "Five Arrowz Hotel interior"}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 75vw"
        className="object-cover object-[56%_44%] lg:object-[50%_48%]"
      />

      {clips.map((clip, idx) => {
        if (failedIndices[idx]) return null;

        const isActive = idx === activeIndex;
        const isNext = idx === activeIndex + 1;
        const shouldPreload =
          (idx === 0 && (preloadFirst || started)) ||
          isActive ||
          (started && isNext);

        return (
          <video
            key={clip.id}
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            src={shouldPreload ? clip.src : undefined}
            poster={clip.poster}
            muted
            playsInline
            preload={isActive ? "auto" : shouldPreload ? "metadata" : "none"}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            aria-hidden="true"
            style={{
              transitionDuration: `${clip.crossfadeMs}ms`,
            }}
            onTimeUpdate={(e) => {
              if (!started || idx !== activeIndex) return;
              const isLastClip = idx === clips.length - 1;
              if (isLastClip && !HERO_SEQUENCE_SETTINGS.loopSequence) return;

              const el = e.currentTarget;
              if (
                Number.isFinite(el.duration) &&
                el.duration > 0 &&
                el.duration - el.currentTime <=
                  HERO_SEQUENCE_SETTINGS.crossfadeLeadSec
              ) {
                advanceToNextClip(idx);
              }
            }}
            onEnded={() => {
              if (!started || idx !== activeIndex) return;
              const isLastClip = idx === clips.length - 1;
              if (!isLastClip || HERO_SEQUENCE_SETTINGS.loopSequence) {
                advanceToNextClip(idx);
              }
            }}
            onError={() => handleClipError(idx)}
            className={`absolute inset-0 h-full w-full object-cover ${clip.objectPositionClass} transition-opacity ease-out ${
              isActive ? "opacity-100 z-[2]" : "opacity-0 z-[1] pointer-events-none"
            }`}
          />
        );
      })}
    </div>
  );
}
