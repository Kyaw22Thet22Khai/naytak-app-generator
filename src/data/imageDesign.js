/**
 * Image editor design data — canvas sizes and preset templates (Phase 6).
 * Reuses the shared ICONS palette and color/font presets.
 */

import { el } from "../model/website.js";

/** Preset canvas sizes. */
export const IMAGE_SIZES = [
  { id: "og", label: "Banner", w: 1200, h: 630, hint: "Social / OG image" },
  { id: "square", label: "Square", w: 1080, h: 1080, hint: "Instagram post" },
  { id: "portrait", label: "Portrait", w: 1080, h: 1350, hint: "Feed post" },
  { id: "story", label: "Story", w: 1080, h: 1920, hint: "Stories / Reels" },
  { id: "slide", label: "Slide", w: 1200, h: 900, hint: "Presentation" },
  { id: "wide", label: "Wide", w: 1920, h: 1080, hint: "YouTube / hero" },
];

/** Preset templates. Each returns { canvas, background, elements }. */
export const IMAGE_TEMPLATES = [
  {
    id: "quote",
    name: "Quote card",
    hint: "A bold, shareable quote",
    build: () => ({
      canvas: { w: 1080, h: 1080 },
      background: {
        type: "gradient",
        color: "#6366f1",
        color2: "#a855f7",
        angle: 135,
        imageDataUrl: "",
      },
      elements: [
        el("shape", 90, 110, 120, 120, {
          shape: "circle",
          fill: "rgba(255,255,255,0.14)",
        }),
        el("icon", 495, 70, 90, 90, { icon: "sparkles", color: "#ffffff" }),
        el("text", 140, 220, 800, 500, {
          text: "“Great things never come from comfort zones.”",
          font: "Playfair Display",
          fontSize: 64,
          weight: "800",
          color: "#ffffff",
          align: "center",
        }),
        el("shape", 450, 720, 180, 3, {
          shape: "rect",
          fill: "rgba(255,255,255,0.6)",
          radius: 99,
        }),
        el("text", 240, 760, 600, 60, {
          text: "— Anonymous",
          font: "Poppins",
          fontSize: 26,
          weight: "600",
          color: "rgba(255,255,255,0.92)",
          align: "center",
        }),
      ],
    }),
  },
  {
    id: "meme",
    name: "Meme",
    hint: "Classic top & bottom text",
    build: () => ({
      canvas: { w: 1080, h: 1080 },
      background: {
        type: "solid",
        color: "#ffffff",
        color2: "#ffffff",
        angle: 135,
        imageDataUrl: "",
      },
      elements: [
        el("text", 60, 60, 960, 120, {
          text: "WHEN THE PLAN COMES TOGETHER",
          font: "Arial",
          fontSize: 46,
          weight: "900",
          color: "#111111",
          align: "center",
        }),
        el("shape", 240, 260, 600, 480, {
          shape: "rect",
          fill: "#e2e8f0",
          radius: 24,
        }),
        el("icon", 480, 420, 120, 120, { icon: "rocket", color: "#64748b" }),
        el("text", 60, 800, 960, 120, {
          text: "AND NOBODY BELIEVED ME",
          font: "Arial",
          fontSize: 46,
          weight: "900",
          color: "#111111",
          align: "center",
        }),
      ],
    }),
  },
  {
    id: "announcement",
    name: "Announcement",
    hint: "Big news with a call to action",
    build: () => ({
      canvas: { w: 1080, h: 1350 },
      background: {
        type: "gradient",
        color: "#0ea5e9",
        color2: "#2563eb",
        angle: 160,
        imageDataUrl: "",
      },
      elements: [
        el("icon", 470, 120, 140, 140, { icon: "star", color: "#fde68a" }),
        el("text", 140, 340, 800, 110, {
          text: "We're launching!",
          font: "Poppins",
          fontSize: 72,
          weight: "800",
          color: "#ffffff",
          align: "center",
        }),
        el("text", 180, 480, 720, 120, {
          text: "Meet Nimbus — the friendliest design tool on the internet.",
          font: "Poppins",
          fontSize: 30,
          color: "rgba(255,255,255,0.92)",
          align: "center",
        }),
        el("shape", 340, 700, 400, 96, {
          shape: "rect",
          fill: "#ffffff",
          radius: 999,
        }),
        el("text", 340, 700, 400, 96, {
          text: "Join the waitlist",
          font: "Poppins",
          fontSize: 30,
          weight: "700",
          color: "#2563eb",
          align: "center",
        }),
        el("text", 240, 900, 600, 50, {
          text: "No credit card required",
          font: "Poppins",
          fontSize: 22,
          color: "rgba(255,255,255,0.8)",
          align: "center",
        }),
      ],
    }),
  },
  {
    id: "thankyou",
    name: "Thank you",
    hint: "A warm note of gratitude",
    build: () => ({
      canvas: { w: 1200, h: 900 },
      background: {
        type: "gradient",
        color: "#fb7185",
        color2: "#f97316",
        angle: 135,
        imageDataUrl: "",
      },
      elements: [
        el("shape", 480, 130, 240, 240, {
          shape: "circle",
          fill: "rgba(255,255,255,0.14)",
        }),
        el("icon", 540, 190, 120, 120, { icon: "heart", color: "#ffffff" }),
        el("text", 200, 460, 800, 120, {
          text: "Thank you!",
          font: "Poppins",
          fontSize: 84,
          weight: "800",
          color: "#ffffff",
          align: "center",
        }),
        el("text", 260, 600, 680, 70, {
          text: "Your order is on its way. We appreciate you.",
          font: "Poppins",
          fontSize: 28,
          color: "rgba(255,255,255,0.92)",
          align: "center",
        }),
      ],
    }),
  },
  {
    id: "event",
    name: "Event",
    hint: "Date, title and details",
    build: () => ({
      canvas: { w: 1200, h: 900 },
      background: {
        type: "image",
        color: "#0f172a",
        color2: "#0f172a",
        angle: 135,
        imageDataUrl: "",
      },
      elements: [
        el("shape", 0, 0, 1200, 900, {
          shape: "rect",
          fill: "rgba(15,23,42,0.72)",
          radius: 0,
        }),
        el("text", 250, 160, 700, 70, {
          text: "SAT · AUG 22 · 6PM",
          font: "Poppins",
          fontSize: 26,
          weight: "700",
          color: "#fde68a",
          align: "center",
          letterSpacing: 5,
        }),
        el("text", 150, 270, 900, 160, {
          text: "Summer Music Night",
          font: "Poppins",
          fontSize: 84,
          weight: "800",
          color: "#ffffff",
          align: "center",
        }),
        el("text", 260, 460, 680, 70, {
          text: "Live sets · Food trucks · Sunset",
          font: "Poppins",
          fontSize: 28,
          color: "rgba(255,255,255,0.9)",
          align: "center",
        }),
        el("shape", 440, 600, 320, 84, {
          shape: "rect",
          fill: "#f97316",
          radius: 999,
        }),
        el("text", 440, 600, 320, 84, {
          text: "Get tickets",
          font: "Poppins",
          fontSize: 28,
          weight: "800",
          color: "#ffffff",
          align: "center",
        }),
      ],
    }),
  },
];
