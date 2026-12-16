/**
 * Website design data — element palette + starter templates (Phase 3).
 */

import { el, svgImageDataUrl, DEFAULT_PAGE_H } from "../model/website.js";

/** The "add element" palette shown in the left panel. */
export const ELEMENT_PALETTE = [
  { type: "heading", label: "Heading", hint: "Big title text", glyph: "H1" },
  { type: "text", label: "Text", hint: "Body copy", glyph: "T" },
  { type: "button", label: "Button", hint: "Call to action", glyph: "▢" },
  { type: "image", label: "Image", hint: "Upload a picture", glyph: "▣" },
  { type: "shape", label: "Shape", hint: "Colored block", glyph: "▭" },
  { type: "divider", label: "Divider", hint: "Horizontal line", glyph: "—" },
  { type: "icon", label: "Icon", hint: "Vector icon on a chip", glyph: "✦" },
  { type: "list", label: "List", hint: "Bulleted points", glyph: "☰" },
  { type: "video", label: "Video", hint: "YouTube or video file", glyph: "▶" },
];

/** Selectable vector icons (24×24 viewBox, filled with currentColor). */
export const ICONS = [
  {
    id: "sparkles",
    label: "Sparkles",
    paths: [
      "M9.94 15.5a2 2 0 0 0-1.44-1.44l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z",
    ],
  },
  { id: "bolt", label: "Bolt", paths: ["M13 2 3 14h9l-1 8 10-12h-9l1-8z"] },
  {
    id: "heart",
    label: "Heart",
    paths: [
      "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z",
    ],
  },
  {
    id: "star",
    label: "Star",
    paths: [
      "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    ],
  },
  { id: "check", label: "Check", paths: ["M20 6 9 17l-5-5"] },
  { id: "arrow", label: "Arrow right", paths: ["M5 12h14", "m12 5 7 7-7 7"] },
  {
    id: "mail",
    label: "Mail",
    paths: [
      "M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z",
      "m22 7-10 6L2 7",
    ],
  },
  {
    id: "phone",
    label: "Phone",
    paths: [
      "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
    ],
  },
  {
    id: "map-pin",
    label: "Map pin",
    paths: [
      "M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0",
      "M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    ],
  },
  {
    id: "globe",
    label: "Globe",
    paths: [
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20",
      "M2 12h20",
      "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
    ],
  },
  {
    id: "clock",
    label: "Clock",
    paths: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20", "M12 6v6l4 2"],
  },
  {
    id: "users",
    label: "Users",
    paths: [
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
      "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
      "M22 21v-2a4 4 0 0 0-3-3.87",
      "M16 3.13a4 4 0 0 1 0 7.75",
    ],
  },
  {
    id: "camera",
    label: "Camera",
    paths: [
      "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",
      "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    ],
  },
  { id: "play", label: "Play", paths: ["m6 3 14 9-14 9V3z"] },
  {
    id: "music",
    label: "Music",
    paths: [
      "M9 18V5l12-2v13",
      "M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
      "M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    ],
  },
  { id: "code", label: "Code", paths: ["m16 18 6-6-6-6", "m8 6-6 6 6 6"] },
  {
    id: "rocket",
    label: "Rocket",
    paths: [
      "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",
      "m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",
      "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",
      "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
    ],
  },
  {
    id: "shield",
    label: "Shield",
    paths: [
      "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
    ],
  },
  {
    id: "settings",
    label: "Settings",
    paths: [
      "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
      "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
    ],
  },
  {
    id: "layers",
    label: "Layers",
    paths: [
      "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z",
      "m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65",
      "m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65",
    ],
  },
  {
    id: "download",
    label: "Download",
    paths: [
      "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
      "m7 10 5 5 5-5",
      "M12 15V3",
    ],
  },
  {
    id: "lock",
    label: "Lock",
    paths: ["M7 11V7a5 5 0 0 1 10 0v4", "M3 11h18v10H3z"],
  },
  {
    id: "link",
    label: "Link",
    paths: [
      "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
      "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
    ],
  },
  {
    id: "target",
    label: "Target",
    paths: [
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20",
      "M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12",
      "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
    ],
  },
  {
    id: "instagram",
    label: "Instagram",
    paths: [
      "M17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5z",
      "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z",
      "M17.5 6.5h.01",
    ],
  },
  {
    id: "facebook",
    label: "Facebook",
    paths: [
      "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
    ],
  },
  {
    id: "youtube",
    label: "YouTube",
    paths: [
      "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z",
      "M9.75 15.02l5.75-3.27-5.75-3.27z",
    ],
  },
  {
    id: "calendar",
    label: "Calendar",
    paths: [
      "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
      "M3 10h18",
      "M8 2v4",
      "M16 2v4",
    ],
  },
  {
    id: "bell",
    label: "Bell",
    paths: [
      "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9",
      "M13.73 21a2 2 0 0 1-3.46 0",
    ],
  },
  {
    id: "gift",
    label: "Gift",
    paths: [
      "M20 12v10H4V12",
      "M2 7h20v5H2z",
      "M12 22V7",
      "M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z",
      "M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z",
    ],
  },
  {
    id: "tag",
    label: "Tag",
    paths: [
      "M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.41l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z",
      "M7 7h.01",
    ],
  },
  {
    id: "flame",
    label: "Flame",
    paths: [
      "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z",
    ],
  },
  {
    id: "thumbs-up",
    label: "Thumbs up",
    paths: [
      "M7 10v12",
      "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z",
    ],
  },
  {
    id: "trophy",
    label: "Trophy",
    paths: [
      "M6 9H4.5a2.5 2.5 0 0 1 0-5H6",
      "M18 9h1.5a2.5 2.5 0 0 0 0-5H18",
      "M4 22h16",
      "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22",
      "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22",
      "M18 2H6v7a6 6 0 0 0 12 0V2z",
    ],
  },
  {
    id: "home",
    label: "Home",
    paths: ["m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 22V12h6v10"],
  },
  {
    id: "bookmark",
    label: "Bookmark",
    paths: ["M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"],
  },
  {
    id: "moon",
    label: "Moon",
    paths: ["M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"],
  },
  {
    id: "cloud",
    label: "Cloud",
    paths: ["M17.5 19a4.5 4.5 0 1 0 0-9h-1.8A7 7 0 1 0 4 15.9"],
  },
  {
    id: "eye",
    label: "Eye",
    paths: [
      "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z",
      "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
    ],
  },
  {
    id: "image",
    label: "Image",
    paths: [
      "M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z",
      "M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
      "m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21",
    ],
  },
  {
    id: "crown",
    label: "Crown",
    paths: ["M2 18h20l-2.5-9.5-4.5 4-3-6.5-3 6.5-4.5-4z"],
  },
  {
    id: "gem",
    label: "Gem",
    paths: [
      "M6 3h12l4 6-10 13L2 9z",
      "M11 3 8 9l4 6 4-6-3-6z",
    ],
  },
  {
    id: "flag",
    label: "Flag",
    paths: [
      "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z",
      "M4 22v-7",
    ],
  },
  {
    id: "briefcase",
    label: "Briefcase",
    paths: [
      "M20 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z",
      "M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2",
    ],
  },
  {
    id: "folder",
    label: "Folder",
    paths: [
      "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z",
    ],
  },
  {
    id: "file",
    label: "File",
    paths: [
      "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z",
      "M14 2v6h6",
    ],
  },
  {
    id: "award",
    label: "Award",
    paths: [
      "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
      "m8.21 13.89-1.21 7.11 5-3 5 3-1.21-7.12",
    ],
  },
  {
    id: "send",
    label: "Send",
    paths: ["m22 2-7 20-4-9-9-4z", "M22 2 11 13"],
  },
  {
    id: "leaf",
    label: "Leaf",
    paths: [
      "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z",
      "M2 21c0-3 1.85-5.36 5.08-6",
    ],
  },
  {
    id: "droplet",
    label: "Droplet",
    paths: [
      "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z",
    ],
  },
  {
    id: "shopping-bag",
    label: "Shopping bag",
    paths: [
      "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z",
      "M3 6h18",
      "M16 10a4 4 0 0 1-8 0",
    ],
  },
  {
    id: "message-circle",
    label: "Message",
    paths: [
      "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
    ],
  },
  {
    id: "thumbs-down",
    label: "Thumbs down",
    paths: [
      "M17 14V2",
      "M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z",
    ],
  },
  {
    id: "umbrella",
    label: "Umbrella",
    paths: ["M12 12v8a2 2 0 0 0 4 0", "M2 12a10 10 0 0 1 20 0z"],
  },
  {
    id: "credit-card",
    label: "Credit card",
    paths: [
      "M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
      "M1 10h22",
    ],
  },
];

/* Small layout builders shared by several templates. */
function pricingCard(x, name, price, feats, featured) {
  const fg = featured ? "#ffffff" : "#0f172a";
  const sub = featured ? "#94a3b8" : "#64748b";
  const bg = featured ? "#0f172a" : "#ffffff";
  return [
    el("shape", x, 280, 300, 460, {
      bg,
      radius: 24,
      border: 1,
      borderColor: featured ? "#0f172a" : "#e2e8f0",
    }),
    el("heading", x + 24, 320, 250, 44, {
      text: name,
      fontSize: 22,
      weight: "700",
      color: featured ? "#93c5fd" : "#2563eb",
    }),
    el("heading", x + 24, 382, 250, 60, {
      text: price,
      fontSize: 44,
      weight: "800",
      color: fg,
    }),
    el("divider", x + 24, 462, 250, 2, {
      bg: featured ? "#1e293b" : "#e2e8f0",
      thickness: 2,
    }),
    ...feats.map((f, i) =>
      el("text", x + 24, 494 + i * 52, 250, 40, {
        text: `✓ ${f}`,
        fontSize: 16,
        color: sub,
      }),
    ),
    el("button", x + 24, 680, 250, 50, {
      text: featured ? "Get Pro" : "Choose",
      fontSize: 16,
      weight: "700",
      color: featured ? "#0f172a" : "#ffffff",
      bg: featured ? "#ffffff" : "#2563eb",
      radius: 999,
      align: "center",
    }),
  ];
}

function contactRow(x, y, icon, label, value) {
  return [
    el("icon", x, y, 56, 56, {
      icon,
      color: "#2563eb",
      bg: "#dbeafe",
      radius: 14,
    }),
    el("heading", x + 80, y + 2, 260, 28, {
      text: label,
      fontSize: 17,
      weight: "700",
      color: "#0f172a",
    }),
    el("text", x + 80, y + 36, 340, 24, {
      text: value,
      fontSize: 15,
      color: "#64748b",
    }),
  ];
}

function memberCard(x, y, chip, name, role) {
  return [
    el("shape", x, y, 300, 400, {
      bg: "#f8fafc",
      radius: 24,
      border: 1,
      borderColor: "#e2e8f0",
    }),
    el("shape", x + 90, y + 40, 120, 120, { bg: chip, radius: 999 }),
    el("heading", x + 20, y + 200, 260, 40, {
      text: name,
      fontSize: 24,
      weight: "700",
      color: "#0f172a",
      align: "center",
    }),
    el("text", x + 20, y + 252, 260, 40, {
      text: role,
      fontSize: 15,
      color: "#64748b",
      align: "center",
    }),
  ];
}

function faqItem(x, y, q, a) {
  return [
    el("shape", x, y, 480, 190, {
      bg: "#f8fafc",
      radius: 20,
      border: 1,
      borderColor: "#e2e8f0",
    }),
    el("heading", x + 24, y + 24, 430, 44, {
      text: q,
      fontSize: 20,
      weight: "700",
      color: "#0f172a",
    }),
    el("text", x + 24, y + 84, 430, 84, {
      text: a,
      fontSize: 15,
      color: "#64748b",
    }),
  ];
}

/**
 * Starter page layouts, presented as a Canva-style gallery. Each can be
 * added as a NEW page ("Add page") or used to replace the current page.
 */
export const WEBSITE_TEMPLATES = [
  {
    id: "hero",
    name: "Hero landing",
    hint: "Headline + CTA + image",
    bg: "#0f172a",
    height: 900,
    build: () => [
      el("heading", 90, 150, 640, 120, {
        text: "Make something people remember",
        fontSize: 60,
        weight: "800",
        color: "#ffffff",
        font: "Space Grotesk",
      }),
      el("text", 90, 310, 560, 80, {
        text: "A clear, confident opening line about what you do and who it's for.",
        fontSize: 21,
        color: "#cbd5e1",
      }),
      el("button", 90, 430, 210, 58, {
        text: "Get started",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#2563eb",
        radius: 999,
        align: "center",
      }),
      el("button", 320, 430, 210, 58, {
        text: "Learn more",
        fontSize: 18,
        weight: "600",
        color: "#ffffff",
        bg: "transparent",
        border: 2,
        borderColor: "#334155",
        radius: 999,
        align: "center",
      }),
      el("image", 740, 140, 380, 320, {
        src: svgImageDataUrl("#2563eb", "#7c3aed", "Your product"),
        radius: 24,
      }),
      el("divider", 90, 560, 1020, 2, { bg: "#1e293b", thickness: 2 }),
    ],
  },
  {
    id: "features",
    name: "Features",
    hint: "Three columns of value props",
    bg: "#ffffff",
    height: DEFAULT_PAGE_H,
    build: () => [
      el("heading", 90, 120, 700, 84, {
        text: "Why you'll love it",
        fontSize: 46,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      el("divider", 90, 250, 1020, 2, { bg: "#e2e8f0", thickness: 2 }),
      ...[0, 1, 2]
        .map((i) => {
          const x = 90 + i * 360;
          return [
            el("shape", x, 320, 300, 300, {
              bg: "#f8fafc",
              radius: 24,
              border: 1,
              borderColor: "#e2e8f0",
            }),
            el("shape", x + 24, 352, 72, 72, {
              bg: ["#2563eb", "#7c3aed", "#0ea5e9"][i],
              radius: 18,
            }),
            el("heading", x + 24, 456, 250, 48, {
              text: ["Simple", "Fast", "Static"][i],
              fontSize: 24,
              weight: "700",
              color: "#0f172a",
            }),
            el("text", x + 24, 516, 250, 80, {
              text: [
                "A canvas, not a config file. Compose visually, ship instantly.",
                "Plain static HTML with zero build step — loads in a blink.",
                "No database, no API. Just files you can host anywhere.",
              ][i],
              fontSize: 15,
              color: "#64748b",
            }),
          ];
        })
        .flat(),
      el("button", 430, 700, 340, 58, {
        text: "Start building free",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#0f172a",
        radius: 999,
        align: "center",
      }),
    ],
  },
  {
    id: "split",
    name: "Split intro",
    hint: "Text left, image right",
    bg: "#f6f8fb",
    height: 760,
    build: () => [
      el("heading", 90, 190, 520, 110, {
        text: "Design without limits",
        fontSize: 54,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      el("text", 90, 340, 500, 100, {
        text: "Everything on the page is a canvas object. Drag it, resize it, restyle it — the layout is yours, not a template's.",
        fontSize: 20,
        color: "#475569",
      }),
      el("button", 90, 490, 200, 58, {
        text: "Try it now",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#2563eb",
        radius: 999,
        align: "center",
      }),
      el("shape", 700, 120, 420, 520, {
        bg: "#dbeafe",
        radius: 32,
      }),
      el("image", 740, 160, 340, 260, {
        src: svgImageDataUrl("#2563eb", "#6366f1", "Visual"),
        radius: 24,
      }),
      el("heading", 740, 460, 340, 40, {
        text: "Freeform canvas",
        fontSize: 20,
        weight: "700",
        color: "#0f172a",
      }),
    ],
  },
  {
    id: "about",
    name: "About us",
    hint: "Story, stats & a CTA",
    bg: "#ffffff",
    height: 900,
    build: () => [
      el("heading", 90, 120, 620, 84, {
        text: "About us",
        fontSize: 48,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      el("text", 90, 232, 620, 130, {
        text: "We are a small, senior team that ships beautiful products. No layers of process — just clear thinking, honest feedback, and work we're proud of.",
        fontSize: 20,
        color: "#475569",
      }),
      el("image", 770, 120, 340, 300, {
        src: svgImageDataUrl("#0f172a", "#2563eb", "Our team"),
        radius: 24,
      }),
      el("divider", 90, 460, 1020, 2, { bg: "#e2e8f0", thickness: 2 }),
      ...[0, 1, 2]
        .map((i) => {
          const x = 90 + i * 360;
          const [num, label] = [
            ["120+", "Projects shipped"],
            ["40+", "Team members"],
            ["12", "Years of craft"],
          ][i];
          return [
            el("shape", x, 510, 300, 170, {
              bg: "#f8fafc",
              radius: 20,
              border: 1,
              borderColor: "#e2e8f0",
            }),
            el("heading", x + 30, 545, 240, 48, {
              text: num,
              fontSize: 30,
              weight: "800",
              color: "#0f172a",
            }),
            el("text", x + 30, 606, 240, 60, {
              text: label,
              fontSize: 15,
              color: "#64748b",
            }),
          ];
        })
        .flat(),
      el("button", 90, 740, 200, 58, {
        text: "Work with us",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#0f172a",
        radius: 999,
        align: "center",
      }),
    ],
  },
  {
    id: "pricing",
    name: "Pricing",
    hint: "Three plan cards",
    bg: "#ffffff",
    height: 900,
    build: () => [
      el("heading", 90, 110, 600, 84, {
        text: "Simple pricing",
        fontSize: 48,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      el("divider", 90, 240, 1020, 2, { bg: "#e2e8f0", thickness: 2 }),
      ...pricingCard(
        90,
        "Starter",
        "$19",
        ["3 projects", "Basic support", "Community access"],
        false,
      ),
      ...pricingCard(
        450,
        "Pro",
        "$49",
        ["Unlimited projects", "Priority support", "Advanced analytics"],
        true,
      ),
      ...pricingCard(
        810,
        "Team",
        "$99",
        ["Everything in Pro", "5 team seats", "SSO & roles"],
        false,
      ),
    ],
  },
  {
    id: "contact",
    name: "Contact",
    hint: "Details & a CTA",
    bg: "#f6f8fb",
    height: 820,
    build: () => [
      el("heading", 90, 110, 600, 80, {
        text: "Get in touch",
        fontSize: 46,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      el("text", 90, 214, 560, 80, {
        text: "Questions, ideas, or just saying hi — we'd love to hear from you.",
        fontSize: 19,
        color: "#475569",
      }),
      ...contactRow(90, 340, "mail", "Email", "hello@nimbus.studio"),
      ...contactRow(90, 440, "phone", "Phone", "+1 555 010 8844"),
      ...contactRow(90, 540, "map-pin", "Studio", "San Francisco, CA"),
      el("button", 90, 690, 220, 58, {
        text: "Send a message",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#2563eb",
        radius: 999,
        align: "center",
      }),
    ],
  },
  {
    id: "gallery",
    name: "Gallery",
    hint: "Image-led showcase",
    bg: "#0f172a",
    height: 920,
    build: () => [
      el("heading", 90, 110, 600, 80, {
        text: "Our work",
        fontSize: 46,
        weight: "800",
        color: "#ffffff",
        font: "Space Grotesk",
      }),
      el("divider", 90, 230, 1020, 2, { bg: "#1e293b", thickness: 2 }),
      el("image", 90, 280, 470, 280, {
        src: svgImageDataUrl("#2563eb", "#6366f1", "Project A"),
        radius: 20,
      }),
      el("image", 620, 280, 470, 280, {
        src: svgImageDataUrl("#7c3aed", "#db2777", "Project B"),
        radius: 20,
      }),
      el("image", 90, 600, 470, 280, {
        src: svgImageDataUrl("#0ea5e9", "#22d3ee", "Project C"),
        radius: 20,
      }),
      el("image", 620, 600, 470, 280, {
        src: svgImageDataUrl("#f59e0b", "#ef4444", "Project D"),
        radius: 20,
      }),
    ],
  },
  {
    id: "team",
    name: "Team",
    hint: "Member cards",
    bg: "#ffffff",
    height: 900,
    build: () => [
      el("heading", 90, 110, 620, 80, {
        text: "Meet the team",
        fontSize: 46,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      ...memberCard(90, 240, "#dbeafe", "Ava Chen", "Founder & CEO"),
      ...memberCard(450, 240, "#fce7f3", "Noah Patel", "Head of Design"),
      ...memberCard(810, 240, "#dcfce7", "Mia García", "Lead Engineer"),
    ],
  },
  {
    id: "cta",
    name: "Call to action",
    hint: "Bold centered banner",
    bg: "#0f172a",
    height: 540,
    build: () => [
      el("heading", 240, 140, 720, 96, {
        text: "Ready to start?",
        fontSize: 58,
        weight: "800",
        color: "#ffffff",
        align: "center",
        font: "Space Grotesk",
      }),
      el("text", 300, 270, 600, 70, {
        text: "Join thousands of makers building faster with Nimbus.",
        fontSize: 20,
        color: "#cbd5e1",
        align: "center",
      }),
      el("button", 470, 390, 260, 58, {
        text: "Get started free",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#2563eb",
        radius: 999,
        align: "center",
      }),
    ],
  },
  {
    id: "faq",
    name: "FAQ",
    hint: "Question & answer pairs",
    bg: "#ffffff",
    height: 800,
    build: () => [
      el("heading", 90, 110, 620, 76, {
        text: "Frequently asked",
        fontSize: 44,
        weight: "800",
        color: "#0f172a",
        font: "Space Grotesk",
      }),
      ...faqItem(
        90,
        230,
        "How fast can I publish?",
        "Start from a template, drop in your content, and export a static site in minutes.",
      ),
      ...faqItem(
        620,
        230,
        "Do I need to write code?",
        "No. Everything is drag-and-drop; the generated site is plain HTML you can host anywhere.",
      ),
      ...faqItem(
        90,
        470,
        "Is there a database or API?",
        "No. The output is fully static — no backend to set up or maintain.",
      ),
      ...faqItem(
        620,
        470,
        "Can I change the design later?",
        "Yes. Your work auto-saves, and you can edit, duplicate, or reset any page.",
      ),
    ],
  },
];

/**
 * Quick site themes. Clicking one sets the site font, page background, and
 * nav bar colors, and repaints every page's background to match. All of it
 * stays editable in the Site and Page controls, and one undo reverts it.
 */
export const WEBSITE_THEMES = [
  {
    id: "web-clean",
    name: "Clean",
    font: "Inter",
    pageBg: "#ffffff",
    navBg: "#ffffff",
    navText: "#0f172a",
    desc: "Crisp white & ink.",
  },
  {
    id: "web-midnight",
    name: "Midnight",
    font: "Space Grotesk",
    pageBg: "#0f172a",
    navBg: "#0f172a",
    navText: "#f8fafc",
    desc: "Dark slate, bold type.",
  },
  {
    id: "web-sand",
    name: "Sand",
    font: "DM Sans",
    pageBg: "#faf6f0",
    navBg: "#fffdf9",
    navText: "#44403c",
    desc: "Soft sand & warm ink.",
  },
  {
    id: "web-ocean",
    name: "Ocean",
    font: "Manrope",
    pageBg: "#f0f9ff",
    navBg: "#ffffff",
    navText: "#0c4a6e",
    desc: "Cool airy blues.",
  },
  {
    id: "web-forest",
    name: "Forest",
    font: "Sora",
    pageBg: "#f0fdf4",
    navBg: "#ffffff",
    navText: "#14532d",
    desc: "Fresh green calm.",
  },
  {
    id: "web-mono",
    name: "Mono",
    font: "Space Grotesk",
    pageBg: "#fafafa",
    navBg: "#111111",
    navText: "#fafafa",
    desc: "High-contrast monochrome.",
  },
];
