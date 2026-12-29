/**
 * Five Arrowz Hotel — Cinematic Intro & Sequential Hero Video Manifest
 *
 * Centralised timeline configuration so future clips (e.g. Reception footage,
 * extended Corridor footage) or exact frame trims can be updated in one place
 * without rewriting homepage components.
 */

export interface IntroVideoConfig {
  src: string;
  poster: string;
  originalSource: string;
  /** Seconds before video end to begin crossfading into the homepage */
  revealLeadSec: number;
  /** Overlay fade-out duration in milliseconds */
  fadeOutMs: number;
}

export interface HeroSequenceClip {
  id: "reception" | "corridor" | "room";
  label: string;
  /** Flip to `true` once the corresponding MP4 asset is placed in public/assets/videos/ */
  enabled: boolean;
  src: string;
  poster: string;
  /** Reference notes for original master file and trim/speed decisions */
  sourceNotes: string;
  /** Crossfade transition duration into the next clip (ms) */
  crossfadeMs: number;
  /** Responsive object-position classes (preserves original aspect ratio via object-cover) */
  objectPositionClass: string;
}

export const INTRO_VIDEO_CONFIG: IntroVideoConfig = {
  src: "/assets/videos/intro-journey.mp4",
  poster: "/assets/posters/intro-poster.jpg",
  originalSource:
    "assets/videos/watermark-removed-Hotel_promotional_video_journey_8ec14fa5_1080p.mp4",
  revealLeadSec: 0.55,
  fadeOutMs: 850,
};

/**
 * Exact playback sequence behind the existing Five Arrowz homepage hero:
 * 1. Reception (placeholder slot — enable when reception footage is supplied)
 * 2. Corridor  (currently active #1: IMG_3174.MOV 0.00s–3.50s corridor-into-room glide)
 * 3. Room      (final background: IMG_3175.MOV 0.00s–1.90s reversed into centered hero bed)
 */
export const HERO_VIDEO_SEQUENCE: ReadonlyArray<HeroSequenceClip> = [
  {
    id: "reception",
    label: "Five Arrowz Hotel Reception",
    enabled: false,
    src: "/assets/videos/hero-reception.mp4",
    poster: "/assets/posters/reception-poster.jpg",
    sourceNotes:
      "Pending reception footage — add public/assets/videos/hero-reception.mp4 and set enabled: true.",
    crossfadeMs: 1100,
    objectPositionClass: "object-center",
  },
  {
    id: "corridor",
    label: "Five Arrowz Hotel Corridor",
    enabled: true,
    src: "/assets/videos/hero-corridor.mp4",
    poster: "/assets/posters/corridor-poster.jpg",
    sourceNotes:
      "IMG_0286.MOV (4K 60fps) trimmed 7.50s–14.50s (clean symmetrical LED-lit corridor walkthrough, excluding lobby/people and end fire extinguisher), paced 1.3x to ~5.4s at 30fps SDR BT.709.",
    crossfadeMs: 1200,
    objectPositionClass: "object-center",
  },
  {
    id: "room",
    label: "Five Arrowz Hotel Guest Room",
    enabled: true,
    src: "/assets/videos/hero-room.mp4",
    poster: "/assets/posters/room-poster.jpg",
    sourceNotes:
      "IMG_3175.MOV (120fps) trimmed 0.00s–1.90s and reversed (desk & drapery gliding into centered headboard, pillows & halo sconces), slowed 1.8x to ~3.4s at 30fps; holds on final frame.",
    crossfadeMs: 1100,
    objectPositionClass: "object-[56%_44%] lg:object-[50%_48%]",
  },
];

export const HERO_SEQUENCE_SETTINGS = {
  /** Hold the final room clip as the hero background instead of restarting */
  loopSequence: false,
  /** Seconds before clip end to start playing and crossfading into the next clip */
  crossfadeLeadSec: 0.75,
  /** Static real-hotel fallback image for reduced-motion or playback errors */
  fallbackImage: "/assets/posters/room-poster.jpg",
} as const;

export function getActiveHeroVideoClips(): HeroSequenceClip[] {
  return HERO_VIDEO_SEQUENCE.filter((clip) => clip.enabled);
}
