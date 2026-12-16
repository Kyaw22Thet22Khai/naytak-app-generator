import {
  drawModelToCanvas,
  preloadModelImages,
} from "../editor/imageRender.js";

/**
 * Image editor export — rasterizes the design model entirely in the browser
 * (Canvas 2D). No server, no API. Supports PNG / JPEG / WebP output and a
 * resolution multiplier (1x/2x/3x) for retina / print.
 */

const MIME = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const EXT = { png: "png", jpeg: "jpg", webp: "webp" };

/** File extension for an export format (png | jpeg | webp). */
export function imageExtension(format) {
  return EXT[format] || "png";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Rasterize the design to a data URL (await images first). */
export async function exportImageDataUrl(
  model,
  { scale = 1, format = "png", quality = 0.92 } = {},
) {
  await preloadModelImages(model);
  const canvas = document.createElement("canvas");
  drawModelToCanvas(model, canvas, { scale });
  return canvas.toDataURL(MIME[format] || MIME.png, quality);
}

/** Rasterize and download the design as a PNG / JPEG / WebP file. */
export async function downloadImage(
  model,
  filename,
  { scale = 1, format = "png", quality = 0.92 } = {},
) {
  await preloadModelImages(model);
  const canvas = document.createElement("canvas");
  drawModelToCanvas(model, canvas, { scale });
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, MIME[format] || MIME.png, quality),
  );
  if (blob) downloadBlob(blob, filename);
}

/** Rasterize and copy the PNG to the clipboard (supported browsers). */
export async function copyImageToClipboard(model, { scale = 1 } = {}) {
  await preloadModelImages(model);
  const canvas = document.createElement("canvas");
  drawModelToCanvas(model, canvas, { scale });
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob || !navigator.clipboard?.write) return false;
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  return true;
}

/** Human-readable description of the design. */
export function describeImage(model) {
  return `${model.meta?.name || "Untitled design"} · ${model.canvas.w}×${model.canvas.h} · ${model.elements.length} layer(s) · ${model.background.type} background`;
}
