/**
 * Docs / Knowledge base design data — layout templates (Phase 5).
 * Fonts/colors reuse the shared lists in data/design.js.
 */

/** Selectable docs layouts. */
export const DOCS_TEMPLATES = [
  {
    id: "sidebar",
    label: "Sidebar",
    description: "Classic docs with a left navigation sidebar.",
  },
  {
    id: "topnav",
    label: "Top nav",
    description: "A sticky top bar with a collapsible browse menu.",
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Clean reading view with search and prev/next only.",
  },
];

/**
 * Quick-start docs themes. Clicking one pre-fills the layout, color mode,
 * palette, and font — all still editable in the Colors & type controls.
 */
export const DOCS_THEMES = [
  {
    id: "dc-azure",
    name: "Azure",
    template: "sidebar",
    mode: "light",
    primary: "#2563eb",
    accent: "#06b6d4",
    font: "Inter",
    desc: "Classic blue & cyan.",
  },
  {
    id: "dc-forest",
    name: "Forest",
    template: "sidebar",
    mode: "light",
    primary: "#15803d",
    accent: "#0d9488",
    font: "Sora",
    desc: "Calm green & teal.",
  },
  {
    id: "dc-violet",
    name: "Violet",
    template: "topnav",
    mode: "light",
    primary: "#7c3aed",
    accent: "#ec4899",
    font: "Poppins",
    desc: "Violet & pink.",
  },
  {
    id: "dc-slate",
    name: "Slate",
    template: "topnav",
    mode: "light",
    primary: "#334155",
    accent: "#0ea5e9",
    font: "Manrope",
    desc: "Professional slate & sky.",
  },
  {
    id: "dc-ink",
    name: "Ink",
    template: "minimal",
    mode: "light",
    primary: "#0f172a",
    accent: "#6366f1",
    font: "Inter",
    desc: "Minimal ink with indigo.",
  },
  {
    id: "dc-midnight",
    name: "Midnight",
    template: "minimal",
    mode: "dark",
    primary: "#38bdf8",
    accent: "#a855f7",
    font: "Space Grotesk",
    desc: "Sky & violet on dark.",
  },
];
