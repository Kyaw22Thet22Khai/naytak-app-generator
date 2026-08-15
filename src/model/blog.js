/**
 * Blog requirement model — the single source of truth for Phase 2.
 * Mirrors the portfolio model pattern: the wizard writes it, the live
 * preview renders it, and the generator serializes it into a downloadable
 * blog (index.html + one page per post).
 */

import { getDesignTokens } from "./portfolio.js";

export const BLOG_MODEL_VERSION = 1;

export const BLOG_STORAGE_KEY = "naytak.blog.model.v" + BLOG_MODEL_VERSION;

export const defaultBlog = {
  meta: {
    title: "", // blog name
    tagline: "",
    description: "",
    author: "",
    avatarUrl: "",
    avatarDataUrl: "",
    bannerUrl: "",
    bannerDataUrl: "",
    email: "",
    location: "",
  },
  socials: [], // [{ platform, url }]
  posts: [], // [{ title, date, excerpt, content, tags[], coverUrl, coverDataUrl }]
  design: {
    theme: "light", // 'light' | 'dark'
    template: "classic", // blog template id
    themeId: "blog-classic-paper",
    primary: "#2563eb",
    accent: "#7c3aed",
    font: "Inter",
  },
};

/** A rich sample blog so users can preview instantly. */
export const sampleBlog = {
  meta: {
    title: "The Craft Log",
    tagline: "Notes on design, code, and building things that last.",
    description:
      "A personal blog about frontend engineering, design systems, and the occasional deep-dive into how things are built.",
    author: "Ava Chen",
    avatarUrl: "",
    avatarDataUrl: "",
    bannerUrl: "",
    bannerDataUrl: "",
    email: "ava@example.com",
    location: "San Francisco, CA",
  },
  socials: [
    { platform: "github", url: "https://github.com/avachen" },
    { platform: "twitter", url: "https://x.com/avachen" },
    { platform: "linkedin", url: "https://linkedin.com/in/avachen" },
  ],
  posts: [
    {
      title: "Designing a design system that teams actually use",
      date: "2026-05-12",
      excerpt:
        "A design system only works if people adopt it. Here's how we made adoption a first-class goal instead of an afterthought.",
      content:
        "Every design system starts with good intentions and ends with a gallery of unused components. The difference between a system that ships and one that collects dust is not the tokens or the components — it is how the system fits into the daily workflow of the people who build with it.\n\nWe started by interviewing four product teams about their pain points. The surprising takeaway: nobody was asking for more components. They were asking for fewer decisions. So we shipped opinionated defaults, clear guidance, and a single source of truth for every pattern.\n\nAdoption is a product problem, not a documentation problem. Treat your design system like a product with users, and it will be used.",
      tags: ["Design Systems", "Frontend", "Process"],
      coverUrl: "",
      coverDataUrl: "",
    },
    {
      title: "Container queries: the mental model that clicked",
      date: "2026-03-02",
      excerpt:
        "Media queries ask 'how big is the viewport?' Container queries ask 'how big is my context?' Once that clicked, my layout code got simpler.",
      content:
        "For years we styled components for the viewport, then hacked around it with breakpoint utilities. Container queries flip the question: a card should care about the width of its container, not the whole screen.\n\nThe trick was unlearning media queries. I now write components that respond to their container, which means the same component looks right in a narrow sidebar and a wide content column — no duplication.\n\nThis post walks through the mental model, the gotchas (like `container-type: inline-size`), and when container queries are still the wrong tool.",
      tags: ["CSS", "Frontend", "Tutorial"],
      coverUrl: "",
      coverDataUrl: "",
    },
    {
      title: "What I learned shipping my first open-source library",
      date: "2025-11-18",
      excerpt:
        "From a weekend experiment to hundreds of weekly downloads — the practical lessons of maintaining something the world can install.",
      content:
        "Shipping open source is 10% writing code and 90% managing expectations — yours included. The first release is terrifying and anticlimactic at the same time.\n\nThe things that actually moved the needle: a clear README, a minimal API surface, and responding to every issue, even with a 'thanks, looking into it'. Documentation is a feature, and accessibility is not optional.\n\nIf you are thinking about publishing your first package, do it. But write the docs first.",
      tags: ["Open Source", "Career", "Lessons"],
      coverUrl: "",
      coverDataUrl: "",
    },
  ],
  design: {
    theme: "light",
    template: "classic",
    themeId: "blog-classic-paper",
    primary: "#2563eb",
    accent: "#7c3aed",
    font: "Inter",
  },
};

/** URL-friendly slug for the generated blog / ZIP file name. */
export function blogSlug(model) {
  return (model.meta.title || "blog")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Derive design tokens (shared by the live preview AND generated site). */
export function getBlogDesignTokens(design) {
  return getDesignTokens(design);
}
