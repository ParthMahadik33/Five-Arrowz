"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

type NetworkConnection = {
  saveData?: boolean;
};

export function GalleryVideoCard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [inView, setInView] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);

  // Lazy-activate video source only when approaching viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const conn = (navigator as Navigator & { connection?: NetworkConnection })
      .connection;
    const preferMobile = window.innerWidth < 768 || Boolean(conn?.saveData);

    setVideoSrc(
      preferMobile
        ? "/assets/videos/gallery-room-mobile.mp4"
        : "/assets/videos/gallery-room.mp4"
    );
  }, [inView]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      setHasError(false);
      try {
        await video.play();
        setHasStarted(true);
        setIsPlaying(true);
      } catch {
        setHasError(true);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress((video.currentTime / video.duration) * 100);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(100);
  };

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="relative aspect-video w-full overflow-hidden bg-walnut">
        {!hasStarted && (
          <Image
            src="/assets/posters/gallery-poster.jpg"
            alt="Guest room walkthrough preview at Five Arrowz Hotel Sakinaka showing crisp bedding, dark cushions, television, and tea/coffee counter"
            fill
            sizes="(max-width: 1024px) 100vw, 1240px"
            className="object-cover"
          />
        )}

        <video
          ref={videoRef}
          src={videoSrc ?? undefined}
          poster="/assets/posters/gallery-poster.jpg"
          preload="none"
          muted={isMuted}
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onPause={() => setIsPlaying(false)}
          onPlay={() => {
            setHasStarted(true);
            setIsPlaying(true);
          }}
          onError={() => {
            setHasError(true);
            setIsPlaying(false);
          }}
          onClick={togglePlay}
          className={`h-full w-full object-cover cursor-pointer transition-opacity duration-500 ${
            hasStarted ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Subtle resting scrim before playback */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            isPlaying ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(36,27,21,0.10) 0%, rgba(36,27,21,0.22) 55%, rgba(36,27,21,0.58) 100%)",
          }}
        />

        {/* Center Editorial Play Button */}
        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={
              hasStarted
                ? "Resume room walkthrough video"
                : "Play room walkthrough video"
            }
            className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-3 bg-walnut/88 border border-ivory/25 px-6 sm:px-7 py-3.5 rounded-[7px] text-ivory transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-ivory hover:text-ink hover:border-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brass-light cursor-pointer"
          >
            <Play
              className="h-4 w-4 fill-current text-brass-light transition-colors duration-300 group-hover:text-walnut"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">
              {hasStarted ? "Resume Room Tour" : "Play Room Tour"}
            </span>
          </button>
        )}

        {/* Minimal Custom Controls Bar */}
        {hasStarted && (
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-walnut-deep/90 via-walnut-deep/45 to-transparent px-5 sm:px-7 pt-8 pb-4 space-y-3">
            <div
              className="h-[2px] w-full bg-ivory/25 overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full bg-brass-light transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="inline-flex items-center gap-2 text-xs font-medium text-ivory transition-colors duration-300 hover:text-brass-light cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 text-brass-light" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play
                      className="h-4 w-4 text-brass-light fill-current"
                      aria-hidden="true"
                    />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="inline-flex items-center gap-2 text-xs font-medium text-ivory/85 transition-colors duration-300 hover:text-brass-light cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-4 w-4 text-sand/75" aria-hidden="true" />
                    <span className="hidden sm:inline">Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-brass-light" aria-hidden="true" />
                    <span className="hidden sm:inline">Sound On</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {hasError && (
          <div className="absolute inset-x-0 bottom-4 mx-auto max-w-md bg-walnut/95 border border-brass-light/30 px-4 py-2.5 text-center text-xs text-ivory">
            Unable to play video on this connection. Tap Play to try again.
          </div>
        )}
      </div>

      {/* Editorial Caption on Warm Ivory */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-ink/12 pb-6">
        <div>
          <p className="font-editorial text-2xl sm:text-[26px] font-normal text-ink">
            Corridor to guest suite walkthrough
          </p>
          <p className="text-sm text-taupe mt-1">
            An authentic look from our warmly lit guest floor corridor into an
            air-conditioned room interior.
          </p>
        </div>
        <span className="text-xs font-medium text-brass shrink-0">
          Property Film · Click to Play
        </span>
      </div>
    </div>
  );
}
