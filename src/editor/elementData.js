/**
 * Non-component helpers for website elements.
 * (Kept separate from renderElement.jsx for react-refresh/only-export-components.)
 */

/** Inline style for the element's position/size box on the artboard. */
export function elementStyle(el) {
  const p = el.props || {};
  return {
    left: Math.round(el.x),
    top: Math.round(el.y),
    width: Math.round(el.w),
    height: Math.round(el.h),
    fontFamily: `'${p.font || "Inter"}', sans-serif`,
  };
}

/** Turn a YouTube URL into an embed URL (or null for direct files). */
export function videoEmbedUrl(url) {
  const s = String(url || "").trim();
  if (!s) return null;
  const m = s.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/,
  );
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  return null;
}

/** Inline styles for the in-place text editor overlay (matches ElementContent). */
export function textEditorStyle(el) {
  const p = el.props || {};
  const d =
    el.type === "heading"
      ? { fontSize: 56, weight: "800", lineHeight: 1.08 }
      : el.type === "button"
        ? { fontSize: 18, weight: "700", lineHeight: 1.2 }
        : { fontSize: 20, weight: "400", lineHeight: 1.5 };
  return {
    fontFamily: `'${p.font || "Inter"}', sans-serif`,
    fontSize: p.fontSize || d.fontSize,
    fontWeight: p.weight || d.weight,
    fontStyle: p.italic ? "italic" : "normal",
    color: p.color || "#0f172a",
    textAlign: el.type === "button" ? "center" : p.align || "left",
    lineHeight: d.lineHeight,
  };
}

/** Human-friendly label for an element (used in lists / a11y). */
export function elementLabel(el) {
  const p = el.props || {};
  switch (el.type) {
    case "heading":
      return p.text || "Heading";
    case "text":
      return p.text || "Text";
    case "button":
      return p.text || "Button";
    case "image":
      return "Image";
    case "shape":
      return "Shape";
    case "divider":
      return "Divider";
    case "icon":
      return `Icon · ${p.icon || ""}`;
    case "list":
      return `List · ${(p.items || []).length} items`;
    case "video":
      return "Video";
    default:
      return el.type;
  }
}
