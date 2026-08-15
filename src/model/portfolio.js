/**
 * Portfolio requirement model — the single source of truth.
 * The wizard writes it, the live preview renders it, and the code
 * generator serializes it into a downloadable site.
 */

export const MODEL_VERSION = 1;

export const STORAGE_KEY = "naytak.portfolio.model.v" + MODEL_VERSION;

export const defaultPortfolio = {
  profile: {
    name: "",
    title: "",
    tagline: "",
    about: "",
    email: "",
    phone: "",
    location: "",
    avatarUrl: "",
    avatarDataUrl: "",
    bannerUrl: "",
    bannerDataUrl: "",
    resumeUrl: "",
  },
  socials: [], // [{ platform, url }]
  skills: [], // [{ name, level }]
  projects: [], // [{ title, description, tech[], imageUrl, imageDataUrl, liveUrl, repoUrl }]
  experience: [], // [{ role, company, period, bullets[] }]
  education: [], // [{ degree, school, year }]
  sections: {
    enabled: {
      about: true,
      skills: true,
      projects: true,
      experience: true,
      education: true,
      contact: true,
    },
  },
  design: {
    theme: "light", // 'light' | 'dark'
    template: "classic", // 'classic' | 'split' | 'showcase' | 'minimal'
    themeId: "classic-navy", // selected visual theme preset
    primary: "#2563eb",
    accent: "#7c3aed",
    font: "Inter",
    sectionThemes: {
      about: { bg: "default" },
      skills: { bg: "default" },
      projects: { bg: "default" },
      experience: { bg: "default" },
      education: { bg: "default" },
      contact: { bg: "default" },
    },
  },
};

/** A rich sample dataset so users can preview instantly. */
export const samplePortfolio = {
  profile: {
    name: "Ava Chen",
    title: "Frontend Engineer & Designer",
    tagline: "I build fast, accessible web experiences people love to use.",
    about:
      "I'm a frontend engineer with 6+ years of experience crafting products from idea to launch. I care deeply about performance, accessibility, and delightful detail. Currently exploring design systems and the React ecosystem.",
    email: "ava@example.com",
    phone: "+1 555 010 2277",
    location: "San Francisco, CA",
    avatarUrl: "",
    avatarDataUrl: "",
    bannerUrl: "",
    bannerDataUrl: "",
    resumeUrl: "",
  },
  socials: [
    { platform: "github", url: "https://github.com/avachen" },
    { platform: "linkedin", url: "https://linkedin.com/in/avachen" },
    { platform: "twitter", url: "https://x.com/avachen" },
  ],
  skills: [
    { name: "React / TypeScript", level: 95 },
    { name: "CSS & Design Systems", level: 90 },
    { name: "Node.js / APIs", level: 82 },
    { name: "Accessibility", level: 88 },
    { name: "Figma", level: 75 },
  ],
  projects: [
    {
      title: "Pulse Analytics",
      description:
        "A real-time analytics dashboard with custom charting, streaming data, and role-based access for 10k+ users.",
      tech: ["React", "TypeScript", "WebSockets", "D3"],
      imageUrl: "",
      imageDataUrl: "",
      liveUrl: "https://example.com/pulse",
      repoUrl: "https://github.com/avachen/pulse",
    },
    {
      title: "Naytak UI",
      description:
        "An open-source component library with 60+ accessible, themeable components used across internal products.",
      tech: ["React", "CSS", "Storybook"],
      imageUrl: "",
      imageDataUrl: "",
      liveUrl: "https://example.com/naytak",
      repoUrl: "https://github.com/avachen/naytak-ui",
    },
    {
      title: "Trail Notes",
      description:
        "A mobile-first hiking journal that plans routes, tracks progress offline, and syncs when you reconnect.",
      tech: ["React Native", "SQLite", "Maps"],
      imageUrl: "",
      imageDataUrl: "",
      liveUrl: "",
      repoUrl: "https://github.com/avachen/trailnotes",
    },
  ],
  experience: [
    {
      role: "Senior Frontend Engineer",
      company: "Orbit Labs",
      period: "2022 — Present",
      bullets: [
        "Led the migration of a legacy app to React + TypeScript, cutting load time by 45%.",
        "Built and shipped a design system adopted by 4 product teams.",
        "Mentored 5 engineers through architecture reviews and pairing.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Brightline",
      period: "2019 — 2022",
      bullets: [
        "Shipped features for a SaaS analytics platform used by 2M monthly visitors.",
        "Introduced automated accessibility testing into CI.",
      ],
    },
  ],
  education: [
    {
      degree: "B.Sc. Computer Science",
      school: "Stanford University",
      year: "2019",
    },
  ],
  sections: {
    enabled: {
      about: true,
      skills: true,
      projects: true,
      experience: true,
      education: true,
      contact: true,
    },
  },
  design: {
    theme: "light",
    template: "classic",
    themeId: "classic-navy",
    primary: "#2563eb",
    accent: "#7c3aed",
    font: "Inter",
    sectionThemes: {
      about: { bg: "default" },
      skills: { bg: "tint" },
      projects: { bg: "default" },
      experience: { bg: "surface" },
      education: { bg: "default" },
      contact: { bg: "tint" },
    },
  },
};

/** Derive CSS design tokens (shared by the live preview AND the generated site). */
export function getDesignTokens(design) {
  const dark = design?.theme === "dark";
  return {
    "--pf-primary": design?.primary || "#2563eb",
    "--pf-accent": design?.accent || "#7c3aed",
    "--pf-bg": dark ? "#0b1220" : "#f6f8fb",
    "--pf-surface": dark ? "#131c2e" : "#ffffff",
    "--pf-text": dark ? "#e6ecf5" : "#101828",
    "--pf-muted": dark ? "#94a3b8" : "#64748b",
    "--pf-border": dark ? "#2a3a52" : "#e2e8f0",
    "--pf-font": `'${design?.font || "Inter"}', system-ui, -apple-system, sans-serif`,
    colorScheme: dark ? "dark" : "light",
  };
}

/** Immutable set at a dotted path, e.g. setIn(model, 'profile.name', value). */
export function setIn(obj, path, value) {
  if (!path.length) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = obj.slice();
    copy[head] = setIn(obj[head], rest, value);
    return copy;
  }
  return { ...obj, [head]: setIn(obj[head], rest, value) };
}

export function updatePath(model, dottedPath, value) {
  return setIn(model, dottedPath.split("."), value);
}
