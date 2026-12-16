/**
 * Landing page design data — layout templates (Phase 4).
 * Fonts/colors reuse the shared lists in data/design.js.
 */

/** Selectable landing page layouts. */
export const LANDING_TEMPLATES = [
  {
    id: "centered",
    label: "Centered",
    description: "A centered hero with sections stacked below.",
  },
  {
    id: "split",
    label: "Split hero",
    description: "Text on the left, a big product image on the right.",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Bold dark hero band over light content sections.",
  },
];

/**
 * Quick-start landing themes. Clicking one pre-fills the layout, color mode,
 * palette, and font — all still editable in the Colors & type controls.
 */
export const LANDING_THEMES = [
  {
    id: "ln-ocean",
    name: "Ocean",
    template: "centered",
    mode: "light",
    primary: "#2563eb",
    accent: "#06b6d4",
    font: "Inter",
    desc: "Classic blue & cyan.",
  },
  {
    id: "ln-grape",
    name: "Grape",
    template: "centered",
    mode: "light",
    primary: "#7c3aed",
    accent: "#ec4899",
    font: "Poppins",
    desc: "Violet & pink energy.",
  },
  {
    id: "ln-emerald",
    name: "Emerald",
    template: "split",
    mode: "light",
    primary: "#059669",
    accent: "#f59e0b",
    font: "Sora",
    desc: "Fresh green & amber.",
  },
  {
    id: "ln-coral",
    name: "Coral",
    template: "split",
    mode: "light",
    primary: "#e11d48",
    accent: "#fb923c",
    font: "Outfit",
    desc: "Warm coral & peach.",
  },
  {
    id: "ln-nightfall",
    name: "Nightfall",
    template: "dark",
    mode: "light",
    primary: "#6366f1",
    accent: "#22d3ee",
    font: "Space Grotesk",
    desc: "Indigo & cyan over a dark hero.",
  },
  {
    id: "ln-ember",
    name: "Ember",
    template: "dark",
    mode: "light",
    primary: "#f97316",
    accent: "#ef4444",
    font: "Manrope",
    desc: "Fiery orange over a dark hero.",
  },
];
