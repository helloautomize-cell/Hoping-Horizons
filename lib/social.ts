// Social video helpers shared by the SocialVideo player (client) and the
// VideoObject JSON-LD (server). Official URLs only: no scraping, no copied
// thumbnails or video files.
import type { Video } from "./content/schema";

export type VideoLike = Pick<
  Video,
  "platform" | "id" | "title" | "durationSec" | "uploadDate" | "poster"
>;

export const PLATFORM_LABEL: Record<Video["platform"], string> = {
  youtube: "YouTube",
  instagram: "Instagram",
};

/** Public page for the video on its platform ("Open on ..." link). */
export function watchUrl(v: Pick<Video, "platform" | "id">): string {
  return v.platform === "youtube"
    ? `https://www.youtube.com/shorts/${v.id}`
    : `https://www.instagram.com/reel/${v.id}/`;
}

/** Official embed URL. YouTube uses the privacy-enhanced nocookie host. */
export function embedUrl(
  v: Pick<Video, "platform" | "id">,
  autoplay = false,
): string {
  if (v.platform === "youtube") {
    const q = autoplay ? "?autoplay=1&rel=0&playsinline=1" : "?rel=0";
    return `https://www.youtube-nocookie.com/embed/${v.id}${q}`;
  }
  return `https://www.instagram.com/reel/${v.id}/embed/`;
}

/** 41 -> "0:41", 106 -> "1:46". */
export function clock(sec: number): string {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 41 -> "41 seconds", 106 -> "1 min 46 sec" (screen-reader friendly). */
export function spokenDuration(sec: number): string {
  const s = Math.round(sec);
  if (s < 60) return `${s} seconds`;
  return `${Math.floor(s / 60)} min ${s % 60} sec`;
}

/** Approved videos split into players (max 2) and text links. */
export function approvedVideos<T extends Video>(videos: T[] | undefined) {
  const ok = (videos ?? []).filter((v) => v.approved);
  return {
    embeds: ok.filter((v) => v.display === "embed").slice(0, 2),
    links: ok.filter((v) => v.display === "link"),
  };
}

/** Inventoried reels with no matching page yet (eating disorders) and kept
 *  for later. Not rendered anywhere; move into a page's `videos` once a page
 *  exists and the doctor approves. */
export const UNPLACED_VIDEOS: Video[] = [
  {
    platform: "instagram",
    id: "Da7-9dyByrf",
    title: "Trying to eat healthy, or an eating problem?",
    durationSec: 49,
    uploadDate: "2026-07-18",
    approved: false,
    display: "embed",
    note: "No eating-disorder page yet",
  },
  {
    platform: "instagram",
    id: "Da5DovvBeZo",
    title: "It's just a diet. But is it really?",
    durationSec: 30,
    uploadDate: "2026-07-17",
    approved: false,
    display: "embed",
    note: "No eating-disorder page yet",
  },
];
