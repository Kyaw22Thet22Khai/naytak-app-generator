/**
 * Social Post Studio generator — adapts one master design to each platform's
 * size and hands it off (download / clipboard / native Web Share). All in the
 * browser via Canvas 2D; reuses the image editor's drawing engine.
 */

import {
  drawModelToCanvas,
  preloadModelImages,
} from "../editor/imageRender.js";
import { socialSlug } from "../model/social.js";

const MIME = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
const EXT = { png: "png", jpeg: "jpg", webp: "webp" };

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

/** Dominant background colour of the master — fills the letterbox for contain. */
function masterBgColor(master) {
  const bg = master.background || {};
  if (bg.type === "solid") return bg.color || "#111827";
  if (bg.type === "gradient") return bg.color || "#111827";
  return "#111827";
}

/**
 * Render the master design into a platform-sized canvas. `fit` is "cover"
 * (fill the frame, crop overflow) or "contain" (fit inside, letterbox).
 */
export async function renderPlatformCanvas(
  master,
  platform,
  { fit = "cover" } = {},
) {
  await preloadModelImages(master);
  // Rasterize the master once at full resolution.
  const src = document.createElement("canvas");
  drawModelToCanvas(master, src, { scale: 1 });

  const out = document.createElement("canvas");
  out.width = platform.w;
  out.height = platform.h;
  const ctx = out.getContext("2d");
  ctx.fillStyle = masterBgColor(master);
  ctx.fillRect(0, 0, out.width, out.height);

  if (src.width && src.height) {
    const scale =
      fit === "cover"
        ? Math.max(out.width / src.width, out.height / src.height)
        : Math.min(out.width / src.width, out.height / src.height);
    const dw = src.width * scale;
    const dh = src.height * scale;
    ctx.drawImage(src, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
  }
  return out;
}

export async function platformDataUrl(
  master,
  platform,
  { fit = "cover", format = "png", quality = 0.92 } = {},
) {
  const c = await renderPlatformCanvas(master, platform, { fit });
  return c.toDataURL(MIME[format] || MIME.png, quality);
}

async function platformBlob(
  master,
  platform,
  { fit = "cover", format = "png", quality = 0.92 } = {},
) {
  const c = await renderPlatformCanvas(master, platform, { fit });
  return new Promise((resolve) =>
    c.toBlob(resolve, MIME[format] || MIME.png, quality),
  );
}

/** Download the platform-sized image. */
export async function downloadPlatform(
  model,
  platform,
  { fit = "cover", format = "png" } = {},
) {
  const blob = await platformBlob(model.master, platform, { fit, format });
  if (blob) {
    downloadBlob(
      blob,
      `${socialSlug(model)}-${platform.id}.${EXT[format] || "png"}`,
    );
  }
}

/** Caption + hashtags joined the way most platforms expect. */
export function fullCaption(caption, hashtags) {
  const c = (caption || "").trim();
  const h = (hashtags || "").trim();
  if (c && h) return `${c}\n\n${h}`;
  return c || h;
}

/** Copy the caption text to the clipboard. */
export async function copyCaption(text) {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Share the platform-sized image + caption through the OS share sheet.
 * Returns: "shared" | "shared-text" | "cancelled" | "unsupported" | "error".
 */
export async function sharePlatform(
  model,
  platform,
  text,
  { fit = "cover" } = {},
) {
  let blob = null;
  try {
    blob = await platformBlob(model.master, platform, { fit, format: "png" });
  } catch {
    /* fall through to the text-only / unsupported paths with blob = null */
  }

  if (blob && typeof File !== "undefined" && navigator.canShare) {
    const file = new File([blob], `${platform.id}.png`, { type: "image/png" });
    const data = { files: [file], text };
    if (navigator.canShare(data) && navigator.share) {
      try {
        await navigator.share(data);
        return "shared";
      } catch (e) {
        return e?.name === "AbortError" ? "cancelled" : "error";
      }
    }
  }
  // Fallback: text-only share (desktop / unsupported file share).
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return "shared-text";
    } catch (e) {
      return e?.name === "AbortError" ? "cancelled" : "error";
    }
  }
  return "unsupported";
}
