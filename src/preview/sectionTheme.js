/**
 * Per-section background themes.
 * Each section's background is resolved from `design.sectionThemes[<id>]`
 * and exposed as a `--sec-<id>-bg` CSS variable on the template root, which
 * the shared `sectionThemes.css` applies to the matching section element.
 *
 * bg values: default | surface | tint | custom
 */

export const SECTION_IDS = [
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "contact",
];

/** Resolve the CSS value for a section's background. */
export function sectionBackground(model, id) {
  const cfg = model?.design?.sectionThemes?.[id] || {};
  const bg = cfg.bg || "default";
  if (bg === "surface") return "var(--pf-surface)";
  if (bg === "tint") {
    return "color-mix(in srgb, var(--pf-primary) 10%, var(--pf-bg))";
  }
  if (bg === "custom" && cfg.color) return cfg.color;
  return "transparent";
}

/** Style object carrying all per-section background CSS variables. */
export function sectionVars(model) {
  const vars = {};
  for (const id of SECTION_IDS) {
    vars[`--sec-${id}-bg`] = sectionBackground(model, id);
  }
  return vars;
}
