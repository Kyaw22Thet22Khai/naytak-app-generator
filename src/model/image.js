/**
 * Image editor requirement model — Phase 6.
 * A Canva-style design tool for posters, social images, quote cards and
 * memes. One design = a canvas size + a background + a stack of layers
 * (text / shape / icon / photo). Fully client-side: the editor manipulates
 * this model, the live canvas renders it as DOM, and the generator draws
 * it to an offscreen <canvas> and exports a PNG. No DB, no API.
 */

import { uid, el } from "./website.js";

export const IMAGE_MODEL_VERSION = 1;

export const IMAGE_STORAGE_KEY = "naytak.image.model.v" + IMAGE_MODEL_VERSION;

/** Neutral whole-image color adjustments (saturation, hue, etc.). */
export const DEFAULT_FILTER = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hue: 0,
  blur: 0,
};

/** A blank design ready to edit. */
export const defaultImage = {
  meta: { name: "" },
  canvas: { w: 1200, h: 630 },
  background: {
    type: "gradient", // 'solid' | 'gradient' | 'image'
    color: "#f97316",
    color2: "#f43f5e",
    angle: 135,
    imageDataUrl: "",
  },
  filter: { ...DEFAULT_FILTER },
  elements: [
    el("text", 250, 170, 700, 110, {
      text: "Your big idea",
      fontSize: 72,
      weight: "800",
      color: "#ffffff",
      align: "center",
    }),
    el("text", 320, 300, 560, 50, {
      text: "A short, punchy line that sells it.",
      fontSize: 24,
      color: "rgba(255, 255, 255, 0.92)",
      align: "center",
    }),
  ],
};

/** A polished sample design — a "Summer Sale" social banner. */
export const sampleImage = {
  meta: { name: "Summer Sale" },
  canvas: { w: 1200, h: 630 },
  background: {
    type: "gradient",
    color: "#fb923c",
    color2: "#e11d48",
    angle: 135,
    imageDataUrl: "",
  },
  filter: { ...DEFAULT_FILTER },
  elements: [
    el("shape", 0, 0, 1200, 630, {
      shape: "rect",
      fill: "rgba(255,255,255,0.06)",
      radius: 0,
    }),
    el("shape", 92, 76, 200, 200, {
      shape: "circle",
      fill: "rgba(255,255,255,0.12)",
    }),
    el("shape", 940, 420, 170, 170, {
      shape: "circle",
      fill: "rgba(255,255,255,0.10)",
    }),
    el("icon", 560, 92, 80, 80, {
      icon: "bolt",
      color: "#ffedd5",
    }),
    el("text", 250, 210, 700, 60, {
      text: "SUMMER SALE",
      font: "Poppins",
      fontSize: 26,
      weight: "700",
      color: "#ffedd5",
      align: "center",
      letterSpacing: 6,
    }),
    el("text", 130, 280, 940, 130, {
      text: "Up to 50% off",
      font: "Poppins",
      fontSize: 92,
      weight: "800",
      color: "#ffffff",
      align: "center",
    }),
    el("text", 300, 420, 600, 54, {
      text: "Everything you love, for less.",
      font: "Poppins",
      fontSize: 24,
      color: "rgba(255,255,255,0.92)",
      align: "center",
    }),
    el("shape", 485, 496, 230, 62, {
      shape: "rect",
      fill: "#ffffff",
      radius: 999,
    }),
    el("text", 485, 496, 230, 62, {
      text: "Shop the sale →",
      font: "Poppins",
      fontSize: 20,
      weight: "700",
      color: "#e11d48",
      align: "center",
    }),
  ],
};

/** Create a new element with sensible defaults, centered on the canvas. */
export function createImageElement(type, canvas) {
  const w = canvas?.w || 1200;
  const h = canvas?.h || 630;
  switch (type) {
    case "text":
      return el(type, w * 0.2, h * 0.4, w * 0.6, 90, {
        text: "Add your text",
        font: "Inter",
        fontSize: 40,
        weight: "800",
        color: "#0f172a",
        align: "center",
      });
    case "shape":
      return el(type, w * 0.35, h * 0.35, 220, 220, {
        shape: "rect",
        fill: "#f97316",
        radius: 24,
      });
    case "icon":
      return el(type, w * 0.45, h * 0.4, 120, 120, {
        icon: "sparkles",
        color: "#f97316",
      });
    case "photo":
      return el(type, w * 0.25, h * 0.25, w * 0.5, h * 0.5, {
        imageDataUrl: "",
        radius: 20,
        borderWidth: 0,
        borderColor: "#ffffff",
        filter: {
          brightness: 100,
          contrast: 100,
          saturate: 100,
          grayscale: 0,
          sepia: 0,
          blur: 0,
          hue: 0,
        },
      });
    default:
      return el(type, 0, 0, 120, 120, {});
  }
}

/** URL-friendly file name for the exported PNG. */
export function imageSlug(model) {
  return (model.meta?.name || "design")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Safe mutable helpers used by the editor. */
export function updateElement(els, id, patch) {
  return els.map((e) => (e.id === id ? { ...e, ...patch } : e));
}

export function updateElementProps(els, id, propsPatch) {
  return els.map((e) =>
    e.id === id ? { ...e, props: { ...e.props, ...propsPatch } } : e,
  );
}

export function addElement(els, element) {
  return [...els, element];
}

export function removeElement(els, id) {
  return els.filter((e) => e.id !== id);
}

export function duplicateElement(els, id) {
  const i = els.findIndex((e) => e.id === id);
  if (i < 0) return els;
  const copy = {
    ...els[i],
    id: uid(),
    x: els[i].x + 24,
    y: els[i].y + 24,
  };
  return [...els.slice(0, i + 1), copy, ...els.slice(i + 1)];
}

export function reorderElement(els, id, dir) {
  const i = els.findIndex((e) => e.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= els.length) return els;
  const next = [...els];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
