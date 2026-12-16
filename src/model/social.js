/**
 * Social Post Studio model — Phase 7.
 * Compose ONE master design (a full image-editor model) + a caption, then
 * adapt & share it to many platforms. Each platform has its own export size
 * and caption limit. Fully client-side: the master is rendered to each
 * platform's canvas size (cover/contain), exported, or handed to the native
 * Web Share sheet. No server, no platform API.
 */

import { defaultImage, sampleImage } from "./image.js";

export const SOCIAL_MODEL_VERSION = 1;
export const SOCIAL_STORAGE_KEY =
  "naytak.social.model.v" + SOCIAL_MODEL_VERSION;

/**
 * Target platforms / formats. w×h is the exported pixel size; captionMax is
 * the platform's caption character limit (used for the live counter).
 */
export const SOCIAL_PLATFORMS = [
  // Instagram
  { id: "ig-square", platform: "Instagram", emoji: "📷", label: "Square post", w: 1080, h: 1080, captionMax: 2200 },
  { id: "ig-portrait", platform: "Instagram", emoji: "📷", label: "Portrait", w: 1080, h: 1350, captionMax: 2200 },
  { id: "ig-story", platform: "Instagram", emoji: "📷", label: "Story / Reel", w: 1080, h: 1920, captionMax: 2200 },
  // Facebook
  { id: "fb-feed", platform: "Facebook", emoji: "👍", label: "Feed", w: 1200, h: 630, captionMax: 63206 },
  { id: "fb-square", platform: "Facebook", emoji: "👍", label: "Square", w: 1080, h: 1080, captionMax: 63206 },
  { id: "fb-story", platform: "Facebook", emoji: "👍", label: "Story", w: 1080, h: 1920, captionMax: 63206 },
  // Viber
  { id: "viber-square", platform: "Viber", emoji: "💜", label: "Square", w: 1080, h: 1080, captionMax: 7000 },
  { id: "viber-story", platform: "Viber", emoji: "💜", label: "Story", w: 1080, h: 1920, captionMax: 7000 },
  // Others
  { id: "x-post", platform: "X", emoji: "✖️", label: "Post", w: 1600, h: 900, captionMax: 280 },
  { id: "li-post", platform: "LinkedIn", emoji: "💼", label: "Post", w: 1200, h: 627, captionMax: 3000 },
  { id: "tg-post", platform: "Telegram", emoji: "✈️", label: "Post", w: 1280, h: 720, captionMax: 4096 },
];

export function platformById(id) {
  return SOCIAL_PLATFORMS.find((p) => p.id === id) || null;
}

/** Platforms grouped by name, in listing order — for the picker UI. */
export function platformGroups() {
  const groups = [];
  for (const p of SOCIAL_PLATFORMS) {
    let g = groups.find((x) => x.platform === p.platform);
    if (!g) {
      g = { platform: p.platform, emoji: p.emoji, items: [] };
      groups.push(g);
    }
    g.items.push(p);
  }
  return groups;
}

/** A blank studio: a default design, no caption, a few common targets. */
export const defaultSocial = {
  master: structuredClone(defaultImage),
  caption: "",
  hashtags: "",
  fit: "cover", // 'cover' (fill, crop) | 'contain' (fit, letterbox)
  platforms: ["ig-square", "fb-feed", "viber-story"],
};

/** A polished sample post. */
export const sampleSocial = {
  master: structuredClone(sampleImage),
  caption:
    "Summer Sale is ON! 🌞 Up to 50% off everything — grab your favourites before they're gone.",
  hashtags: "#summersale #discount #shopnow #naytak",
  fit: "cover",
  platforms: ["ig-square", "ig-story", "fb-feed", "viber-story"],
};

/** Short slug for export filenames. */
export function socialSlug(model) {
  const name = model.master?.meta?.name || "post";
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "post"
  );
}
