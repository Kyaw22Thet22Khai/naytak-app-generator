/** Escape a string for safe use inside an HTML attribute value. */
function escAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Collapse whitespace and trim a string to a sensible meta-description length. */
function normalizeDesc(value, max = 200) {
  const text = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/**
 * Build SEO + social-share meta tags for a generated page's <head>:
 * a meta description plus Open Graph and Twitter Card tags, so shared
 * links show a proper title, summary, and (when available) image.
 *
 * og:image / twitter:image are emitted only for real http(s) URLs —
 * data-URL uploads can't be fetched by social scrapers, so they are
 * skipped rather than bloating every page with unusable base64.
 *
 * @param {object} opts
 * @param {string} opts.title        Page/site title.
 * @param {string} [opts.description] Short summary.
 * @param {string} [opts.image]       Absolute image URL (http/https only).
 * @param {string} [opts.type]        Open Graph type (website, article, profile…).
 * @returns {string} Newline-joined meta tags (no leading/trailing newline).
 */
export function buildSeoMeta({ title, description, image, type = "website" } = {}) {
  const t = escAttr(title);
  const d = escAttr(normalizeDesc(description));
  const httpImage =
    typeof image === "string" && /^https?:\/\//i.test(image.trim())
      ? escAttr(image.trim())
      : "";

  const lines = [];
  if (d) lines.push(`<meta name="description" content="${d}" />`);
  if (t) lines.push(`<meta property="og:title" content="${t}" />`);
  if (d) lines.push(`<meta property="og:description" content="${d}" />`);
  lines.push(`<meta property="og:type" content="${escAttr(type)}" />`);
  if (httpImage) lines.push(`<meta property="og:image" content="${httpImage}" />`);
  lines.push(
    `<meta name="twitter:card" content="${httpImage ? "summary_large_image" : "summary"}" />`,
  );
  if (t) lines.push(`<meta name="twitter:title" content="${t}" />`);
  if (d) lines.push(`<meta name="twitter:description" content="${d}" />`);
  if (httpImage) lines.push(`<meta name="twitter:image" content="${httpImage}" />`);
  return lines.join("\n");
}
