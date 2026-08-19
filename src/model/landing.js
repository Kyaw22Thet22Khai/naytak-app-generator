/**
 * Landing page requirement model — Phase 4.
 * A single-page product / marketing site generated as one self-contained
 * static index.html (no DB, no API). Mirrors the portfolio/blog pattern:
 * the wizard writes it, the live preview renders it, and the generator
 * serializes it into a downloadable site.
 */

import { svgImageDataUrl } from "./website.js";

export const LANDING_MODEL_VERSION = 1;

export const LANDING_STORAGE_KEY =
  "naytak.landing.model.v" + LANDING_MODEL_VERSION;

export const defaultLanding = {
  meta: {
    siteName: "",
    tagline: "",
  },
  hero: {
    heading: "",
    subheading: "",
    primaryCta: "Get started",
    primaryCtaUrl: "",
    secondaryCta: "Learn more",
    secondaryCtaUrl: "",
    imageUrl: "",
    imageDataUrl: "",
  },
  features: [
    { icon: "bolt", title: "", description: "" },
    { icon: "shield", title: "", description: "" },
    { icon: "sparkles", title: "", description: "" },
  ],
  pricing: {
    heading: "Simple pricing",
    plans: [
      {
        name: "Starter",
        price: "$0",
        period: "/mo",
        features: ["First feature", "Second feature"],
        highlighted: false,
        cta: "Start free",
      },
      {
        name: "Pro",
        price: "$19",
        period: "/mo",
        features: ["Everything in Starter", "Priority support"],
        highlighted: true,
        cta: "Get Pro",
      },
      {
        name: "Team",
        price: "$49",
        period: "/mo",
        features: ["Everything in Pro", "Team seats"],
        highlighted: false,
        cta: "Contact us",
      },
    ],
  },
  faq: [
    { q: "", a: "" },
    { q: "", a: "" },
    { q: "", a: "" },
  ],
  contact: {
    heading: "Get in touch",
    subheading: "",
    email: "",
    phone: "",
    location: "",
  },
  ctaBand: {
    heading: "Ready to start?",
    subheading: "",
    button: "Get started",
    buttonUrl: "",
  },
  footer: {
    text: "© 2026",
  },
  sections: {
    enabled: {
      hero: true,
      features: true,
      pricing: true,
      faq: true,
      contact: true,
      cta: true,
    },
  },
  design: {
    theme: "light", // 'light' | 'dark'
    template: "centered", // 'centered' | 'split' | 'dark'
    primary: "#f97316",
    accent: "#f43f5e",
    font: "Inter",
  },
};

/** A rich sample landing page so users can preview instantly. */
export const sampleLanding = {
  meta: {
    siteName: "Pulse",
    tagline: "Know your product, instantly.",
  },
  hero: {
    heading: "Analytics that feel effortless",
    subheading:
      "Pulse turns raw events into clear dashboards your whole team will actually read — no data team required.",
    primaryCta: "Start free",
    primaryCtaUrl: "https://example.com/signup",
    secondaryCta: "See how it works",
    secondaryCtaUrl: "https://example.com/how",
    imageUrl: "",
    imageDataUrl: svgImageDataUrl("#f97316", "#f43f5e", "Pulse dashboards"),
  },
  features: [
    {
      icon: "bolt",
      title: "Instant dashboards",
      description:
        "Connect your data and get a live dashboard in minutes — no SQL, no setup.",
    },
    {
      icon: "users",
      title: "Built for the whole team",
      description:
        "Shareable views, weekly digests, and alerts that keep everyone in sync.",
    },
    {
      icon: "shield",
      title: "Private by default",
      description:
        "Your data stays yours. Enterprise-grade encryption on every plan.",
    },
  ],
  pricing: {
    heading: "Simple pricing that scales with you",
    plans: [
      {
        name: "Starter",
        price: "$0",
        period: "/mo",
        features: ["Up to 1k events / mo", "3 dashboards", "Community support"],
        highlighted: false,
        cta: "Start free",
      },
      {
        name: "Pro",
        price: "$29",
        period: "/mo",
        features: [
          "Unlimited events",
          "Unlimited dashboards",
          "Alerts & weekly digests",
          "Priority support",
        ],
        highlighted: true,
        cta: "Get Pro",
      },
      {
        name: "Team",
        price: "$99",
        period: "/mo",
        features: [
          "Everything in Pro",
          "10 team seats",
          "SSO & roles",
          "Dedicated success manager",
        ],
        highlighted: false,
        cta: "Contact us",
      },
    ],
  },
  faq: [
    {
      q: "How fast can I get set up?",
      a: "Most teams are live in under 15 minutes. Paste in your API key, pick an event, and your first dashboard builds itself.",
    },
    {
      q: "Do I need a data team?",
      a: "No. Pulse is designed so product folks, marketers, and founders can answer their own questions without writing a line of SQL.",
    },
    {
      q: "Is there a free plan?",
      a: "Yes — the Starter plan is free forever and includes 1,000 events per month. No credit card required.",
    },
    {
      q: "Can I cancel anytime?",
      a: "Absolutely. Plans are month-to-month and you can cancel in two clicks — your data exports stay yours.",
    },
  ],
  contact: {
    heading: "Get in touch",
    subheading:
      "Questions, partnerships, or just saying hi — we'd love to hear from you.",
    email: "hello@pulse.dev",
    phone: "+1 555 010 7788",
    location: "San Francisco, CA",
  },
  ctaBand: {
    heading: "Ready to see what Pulse can do?",
    subheading: "Join 2,000+ teams tracking their product with Pulse.",
    button: "Start your free trial",
    buttonUrl: "https://example.com/signup",
  },
  footer: {
    text: "© 2026 Pulse. Built with Naytak Generator.",
  },
  sections: {
    enabled: {
      hero: true,
      features: true,
      pricing: true,
      faq: true,
      contact: true,
      cta: true,
    },
  },
  design: {
    theme: "light",
    template: "split",
    primary: "#f97316",
    accent: "#f43f5e",
    font: "Inter",
  },
};

/** URL-friendly slug for the generated site / ZIP file name. */
export function landingSlug(model) {
  return (model.meta?.siteName || "landing")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Derive design tokens (shared by the live preview AND generated site). */
export function getLandingDesignTokens(design) {
  const dark = design?.theme === "dark";
  return {
    "--ln-primary": design?.primary || "#f97316",
    "--ln-accent": design?.accent || "#f43f5e",
    "--ln-bg": dark ? "#0b1220" : "#ffffff",
    "--ln-surface": dark ? "#111a2c" : "#f6f8fc",
    "--ln-text": dark ? "#e6ecf5" : "#0f172a",
    "--ln-muted": dark ? "#94a3b8" : "#64748b",
    "--ln-border": dark ? "#263450" : "#e2e8f0",
    "--ln-font": `'${design?.font || "Inter"}', sans-serif`,
    colorScheme: dark ? "dark" : "light",
  };
}
