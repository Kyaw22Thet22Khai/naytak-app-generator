/**
 * Image editor rendering helpers — shared by the live DOM canvas and the
 * PNG export. DOM positioning lives here (elementStyle) plus the full
 * Canvas-2D drawing engine (drawModelToCanvas) used to rasterize the design.
 */

import { ICONS } from "../data/websiteDesign.js";

/** CSS transform/filter string for a photo element's props. */
export function photoFilterString(f = {}) {
  const parts = [];
  if (f.brightness !== undefined) parts.push(`brightness(${f.brightness}%)`);
  if (f.contrast !== undefined) parts.push(`contrast(${f.contrast}%)`);
  if (f.saturate !== undefined) parts.push(`saturate(${f.saturate}%)`);
  if (f.grayscale) parts.push(`grayscale(${f.grayscale}%)`);
  if (f.sepia) parts.push(`sepia(${f.sepia}%)`);
  if (f.hue) parts.push(`hue-rotate(${f.hue}deg)`);
  if (f.blur) parts.push(`blur(${f.blur}px)`);
  return parts.join(" ");
}

/** CSS object for an absolutely-positioned element box, scaled by `s`. */
export function elementStyle(e, s = 1) {
  return {
    left: e.x * s,
    top: e.y * s,
    width: e.w * s,
    height: e.h * s,
    transform: e.rotate ? `rotate(${e.rotate}deg)` : undefined,
  };
}

/** Icon paths for a given id (fallback to the first icon). */
export function iconPaths(id) {
  const icon = ICONS.find((i) => i.id === id) || ICONS[0];
  return icon.paths;
}

/**
 * Polygon shapes as normalized [x, y] points (0..1 within the element box).
 * Single source of truth for both the DOM clip-path preview and the Canvas-2D
 * export, so the live canvas and the exported PNG always match.
 */
export const SHAPE_POLYGONS = {
  triangle: [
    [0.5, 0.03],
    [0.97, 0.97],
    [0.03, 0.97],
  ],
  diamond: [
    [0.5, 0],
    [1, 0.5],
    [0.5, 1],
    [0, 0.5],
  ],
  pentagon: [
    [0.5, 0],
    [1, 0.38],
    [0.82, 1],
    [0.18, 1],
    [0, 0.38],
  ],
  hexagon: [
    [0.25, 0.03],
    [0.75, 0.03],
    [1, 0.5],
    [0.75, 0.97],
    [0.25, 0.97],
    [0, 0.5],
  ],
  star: [
    [0.5, 0],
    [0.618, 0.345],
    [0.98, 0.345],
    [0.688, 0.567],
    [0.802, 0.905],
    [0.5, 0.695],
    [0.198, 0.905],
    [0.312, 0.567],
    [0.02, 0.345],
    [0.382, 0.345],
  ],
  "triangle-down": [
    [0.03, 0.03],
    [0.97, 0.03],
    [0.5, 0.97],
  ],
  octagon: [
    [0.29, 0.02],
    [0.71, 0.02],
    [0.98, 0.29],
    [0.98, 0.71],
    [0.71, 0.98],
    [0.29, 0.98],
    [0.02, 0.71],
    [0.02, 0.29],
  ],
  "star-6": [
    [0.5, 0],
    [0.644, 0.25],
    [0.933, 0.25],
    [0.789, 0.5],
    [0.933, 0.75],
    [0.644, 0.75],
    [0.5, 1],
    [0.356, 0.75],
    [0.067, 0.75],
    [0.211, 0.5],
    [0.067, 0.25],
    [0.356, 0.25],
  ],
  plus: [
    [0.34, 0.02],
    [0.66, 0.02],
    [0.66, 0.34],
    [0.98, 0.34],
    [0.98, 0.66],
    [0.66, 0.66],
    [0.66, 0.98],
    [0.34, 0.98],
    [0.34, 0.66],
    [0.02, 0.66],
    [0.02, 0.34],
    [0.34, 0.34],
  ],
  "arrow-right": [
    [0.02, 0.32],
    [0.6, 0.32],
    [0.6, 0.08],
    [0.98, 0.5],
    [0.6, 0.92],
    [0.6, 0.68],
    [0.02, 0.68],
  ],
  chevron: [
    [0.15, 0.05],
    [0.55, 0.05],
    [0.95, 0.5],
    [0.55, 0.95],
    [0.15, 0.95],
    [0.55, 0.5],
  ],
  parallelogram: [
    [0.25, 0.12],
    [1, 0.12],
    [0.75, 0.88],
    [0, 0.88],
  ],
  trapezoid: [
    [0.25, 0.12],
    [0.75, 0.12],
    [1, 0.88],
    [0, 0.88],
  ],
  bolt: [
    [0.6, 0.03],
    [0.25, 0.52],
    [0.47, 0.52],
    [0.38, 0.97],
    [0.78, 0.44],
    [0.53, 0.44],
  ],
};

/** Picker options, in display order. rect/circle are drawn specially. */
export const SHAPE_OPTIONS = [
  { id: "rect", label: "Rectangle" },
  { id: "circle", label: "Circle" },
  { id: "triangle", label: "Triangle" },
  { id: "triangle-down", label: "Triangle (down)" },
  { id: "diamond", label: "Diamond" },
  { id: "pentagon", label: "Pentagon" },
  { id: "hexagon", label: "Hexagon" },
  { id: "octagon", label: "Octagon" },
  { id: "star", label: "Star" },
  { id: "star-6", label: "6-point star" },
  { id: "plus", label: "Plus" },
  { id: "arrow-right", label: "Arrow" },
  { id: "chevron", label: "Chevron" },
  { id: "parallelogram", label: "Parallelogram" },
  { id: "trapezoid", label: "Trapezoid" },
  { id: "bolt", label: "Lightning" },
];

/** CSS clip-path polygon() for a polygon shape, or null for rect/circle. */
export function shapeClipPath(shape) {
  const pts = SHAPE_POLYGONS[shape];
  if (!pts) return null;
  return `polygon(${pts
    .map(([px, py]) => `${(px * 100).toFixed(2)}% ${(py * 100).toFixed(2)}%`)
    .join(", ")})`;
}

/* ------------------------------------------------------------------ */
/* Canvas-2D export engine                                             */
/* ------------------------------------------------------------------ */

function wrapCanvasText(ctx, text, maxWidth) {
  const lines = [];
  String(text || "")
    .split("\n")
    .forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push("");
        return;
      }
      let line = "";
      words.forEach((word) => {
        const test = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(test).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
    });
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r || 0, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const s = Math.max(w / iw, h / ih);
  const dw = iw * s;
  const dh = ih * s;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/* Image preload cache — data URLs decode async, so we load them once and
   reuse the decoded <img> for drawing (and the export). */
const imgCache = new Map();

function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imgCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      imgCache.set(src, null);
      resolve(null);
    };
    img.src = src;
  });
}

function getImage(src) {
  if (!src) return null;
  return imgCache.get(src) || null;
}

/** Await all images referenced by the design (background + photos). */
export async function preloadModelImages(model) {
  const srcs = [];
  if (model.background?.type === "image" && model.background.imageDataUrl) {
    srcs.push(model.background.imageDataUrl);
  }
  (model.elements || []).forEach((e) => {
    if (e.type === "photo" && e.props?.imageDataUrl)
      srcs.push(e.props.imageDataUrl);
  });
  await Promise.all(srcs.map(loadImage));
}

function drawBackground(ctx, model) {
  const { w, h } = model.canvas;
  const bg = model.background;
  if (bg.type === "gradient") {
    const rad = ((bg.angle ?? 135) * Math.PI) / 180;
    const gx = Math.cos(rad) * 0.5;
    const gy = Math.sin(rad) * 0.5;
    const grad = ctx.createLinearGradient(
      w / 2 - gx * w,
      h / 2 - gy * h,
      w / 2 + gx * w,
      h / 2 + gy * h,
    );
    grad.addColorStop(0, bg.color || "#ffffff");
    grad.addColorStop(1, bg.color2 || bg.color || "#ffffff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (bg.type === "image" && bg.imageDataUrl) {
    ctx.fillStyle = bg.color || "#0f172a";
    ctx.fillRect(0, 0, w, h);
    const img = getImage(bg.imageDataUrl);
    if (img) drawCoverImage(ctx, img, 0, 0, w, h);
  } else {
    ctx.fillStyle = bg.color || "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
}

function drawElement(ctx, e, globalFilter = "") {
  const { x, y, w, h } = e;
  ctx.save();
  if (e.rotate) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((e.rotate * Math.PI) / 180);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }
  const p = e.props || {};

  switch (e.type) {
    case "text": {
      ctx.font = `${p.weight || "400"} ${p.fontSize || 40}px "${p.font || "Inter"}, sans-serif`;
      ctx.textAlign = p.align || "left";
      ctx.textBaseline = "middle";
      // Match the DOM preview's letter-spacing. Set before measuring so
      // wrapCanvasText accounts for it; ctx.save/restore resets it after.
      ctx.letterSpacing = p.letterSpacing ? `${p.letterSpacing}px` : "0px";
      if (p.bg) {
        ctx.fillStyle = p.bg;
        drawRoundedRect(ctx, x, y, w, h, p.radius ?? 0);
        ctx.fill();
      }
      const lines = wrapCanvasText(ctx, p.text || "", w);
      const lineH = (p.fontSize || 40) * 1.25;
      const total = lines.length * lineH;
      let startY = y + h / 2 - total / 2 + lineH / 2;
      ctx.fillStyle = p.color || "#0f172a";
      lines.forEach((line) => {
        const tx =
          p.align === "center" ? x + w / 2 : p.align === "right" ? x + w : x;
        ctx.fillText(line, tx, startY);
        startY += lineH;
      });
      break;
    }
    case "shape": {
      ctx.fillStyle = p.fill || "#f97316";
      const shape = p.shape || "rect";
      if (shape === "circle") {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (SHAPE_POLYGONS[shape]) {
        ctx.beginPath();
        SHAPE_POLYGONS[shape].forEach(([px, py], i) => {
          const cx = x + px * w;
          const cy = y + py * h;
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.closePath();
        ctx.fill();
      } else {
        drawRoundedRect(ctx, x, y, w, h, p.radius ?? 0);
        ctx.fill();
      }
      break;
    }
    case "icon": {
      if (p.bg) {
        ctx.fillStyle = p.bg;
        drawRoundedRect(ctx, x, y, w, h, p.radius ?? 0);
        ctx.fill();
      }
      const paths = iconPaths(p.icon);
      const s = Math.min(w, h) / 24;
      ctx.save();
      ctx.translate(x + (w - 24 * s) / 2, y + (h - 24 * s) / 2);
      ctx.scale(s, s);
      ctx.fillStyle = p.color || "#f97316";
      paths.forEach((d) => {
        const path = new Path2D(d);
        ctx.fill(path);
      });
      ctx.restore();
      break;
    }
    case "photo": {
      ctx.save();
      if (p.radius) {
        drawRoundedRect(ctx, x, y, w, h, p.radius);
        ctx.clip();
      }
      const filter = [globalFilter, photoFilterString(p.filter)]
        .filter(Boolean)
        .join(" ");
      if (filter) ctx.filter = filter;
      const img = getImage(p.imageDataUrl);
      if (p.imageDataUrl && img) {
        drawCoverImage(ctx, img, x, y, w, h);
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "28px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Upload a photo", x + w / 2, y + h / 2);
      }
      ctx.restore();
      if (p.borderWidth) {
        ctx.strokeStyle = p.borderColor || "#ffffff";
        ctx.lineWidth = p.borderWidth;
        drawRoundedRect(ctx, x, y, w, h, p.radius ?? 0);
        ctx.stroke();
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/** Rasterize the whole design onto the given canvas (export). */
export function drawModelToCanvas(model, canvas, { scale = 1 } = {}) {
  const { w, h } = model.canvas;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);
  const globalFilter = photoFilterString(model.filter);
  if (globalFilter) ctx.filter = globalFilter;
  drawBackground(ctx, model);
  (model.elements || []).forEach((e) => drawElement(ctx, e, globalFilter));
  return canvas;
}
