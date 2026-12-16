import { defaultLanding } from "../model/landing.js";
import { buildSeoMeta } from "./seoMeta.js";
import { FONTS } from "../data/design.js";
import { ICONS } from "../data/websiteDesign.js";

/**
 * Turn a landing requirement model into a ready-to-run static site.
 * Output: a single self-contained index.html (no DB, no API, no build) +
 * README.md. The HTML mirrors the live preview (src/preview/landing.css).
 */

/** Minimal HTML-escape for user-provided strings. */
function esc(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function attrHref(url) {
  return esc((url || "").trim());
}

const clamp = (arr) => (arr && arr.length ? arr : []);

/** Render one of the 24 hand-drawn icons from the ICONS palette. */
function iconHtml(id) {
  const icon = ICONS.find((i) => i.id === id) || ICONS[0];
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon.paths
    .map((d) => `<path d="${d}"/>`)
    .join("")}</svg>`;
}

const CONTACT_SVG = {
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
};

/** CSS custom-property block set on :root from the design tokens. */
function tokensCss(design) {
  const dark = design?.theme === "dark";
  return `:root{
--ln-primary:${design?.primary || "#f97316"};
--ln-accent:${design?.accent || "#f43f5e"};
--ln-bg:${dark ? "#0b1220" : "#ffffff"};
--ln-surface:${dark ? "#111a2c" : "#f6f8fc"};
--ln-text:${dark ? "#e6ecf5" : "#0f172a"};
--ln-muted:${dark ? "#94a3b8" : "#64748b"};
--ln-border:${dark ? "#263450" : "#e2e8f0"};
--ln-font:'${design?.font || "Inter"}',sans-serif;
--ln-radius:18px;
}`;
}

function fontLink(design) {
  const font = FONTS.find((f) => f.name === design?.font);
  if (!font) return "";
  return `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${font.url}" rel="stylesheet" />`;
}

function heroHtml(model) {
  const { hero, meta } = model;
  const image = hero.imageDataUrl || hero.imageUrl || "";
  const primaryUrl = hero.primaryCtaUrl || "#cta";
  const secondaryUrl = hero.secondaryCtaUrl || "#features";
  return `<header class="hero">
  <div class="container hero-inner">
    <div class="hero-copy">
      <p class="kicker">${esc(meta.tagline || "Your tagline goes here")}</p>
      <h1>${esc(hero.heading)}</h1>
      <p class="hero-sub">${esc(hero.subheading)}</p>
      <div class="hero-actions">
        <a class="btn btn--primary" href="${attrHref(primaryUrl)}">${esc(hero.primaryCta || "Get started")}</a>
        <a class="btn btn--ghost" href="${attrHref(secondaryUrl)}">${esc(hero.secondaryCta || "Learn more")}</a>
      </div>
    </div>
    ${image ? `<div class="hero-media"><img src="${attrHref(image)}" alt="${esc(meta.siteName || hero.heading || "Product screenshot")}"/></div>` : ""}
  </div>
</header>`;
}

function featuresHtml(model) {
  const items = clamp(model.features).filter((f) => f.title.trim());
  if (!items.length) return "";
  return `<section class="section" id="features">
  <div class="container">
    <h2 class="section-title">Features</h2>
    <div class="features">
      ${items
        .map(
          (f) => `<article class="feature">
        <span class="feature-icon">${iconHtml(f.icon)}</span>
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.description)}</p>
      </article>`,
        )
        .join("")}
    </div>
  </div>
</section>`;
}

function pricingHtml(model) {
  const plans = clamp(model.pricing.plans).filter((p) => p.name.trim());
  if (!plans.length) return "";
  return `<section class="section section--surface" id="pricing">
  <div class="container">
    <h2 class="section-title">${esc(model.pricing.heading)}</h2>
    <div class="plans">
      ${plans
        .map(
          (p) => `<article class="plan${p.highlighted ? " is-hot" : ""}">
        <h3 class="plan-name">${esc(p.name)}</h3>
        <div class="plan-price"><span>${esc(p.price || "$0")}</span>${p.period ? `<em>${esc(p.period)}</em>` : ""}</div>
        <ul class="plan-features">${clamp(p.features)
          .map((f) => `<li>${esc(f)}</li>`)
          .join("")}</ul>
        <a class="btn btn--primary btn--block" href="#cta">${esc(p.cta || "Choose plan")}</a>
      </article>`,
        )
        .join("")}
    </div>
  </div>
</section>`;
}

function faqHtml(model) {
  const items = clamp(model.faq).filter((f) => f.q.trim() && f.a.trim());
  if (!items.length) return "";
  return `<section class="section" id="faq">
  <div class="container container--narrow">
    <h2 class="section-title">Frequently asked questions</h2>
    <div class="faq">
      ${items
        .map(
          (f, i) => `<details class="faq-item"${i === 0 ? " open" : ""}>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`,
        )
        .join("")}
    </div>
  </div>
</section>`;
}

function contactHtml(model) {
  const c = model.contact;
  return `<section class="section section--surface" id="contact">
  <div class="container container--narrow">
    <h2 class="section-title">${esc(c.heading)}</h2>
    ${c.subheading ? `<p class="lead">${esc(c.subheading)}</p>` : ""}
    <div class="contact">
      ${c.email ? `<a class="contact-item" href="mailto:${attrHref(c.email)}"><span class="contact-icon">${CONTACT_SVG.mail}</span><strong>Email</strong><span>${esc(c.email)}</span></a>` : ""}
      ${c.phone ? `<div class="contact-item"><span class="contact-icon">${CONTACT_SVG.phone}</span><strong>Phone</strong><span>${esc(c.phone)}</span></div>` : ""}
      ${c.location ? `<div class="contact-item"><span class="contact-icon">${CONTACT_SVG.pin}</span><strong>Location</strong><span>${esc(c.location)}</span></div>` : ""}
    </div>
  </div>
</section>`;
}

function ctaHtml(model) {
  const b = model.ctaBand;
  return `<section class="cta" id="cta">
  <div class="container cta-inner">
    <h2>${esc(b.heading)}</h2>
    ${b.subheading ? `<p>${esc(b.subheading)}</p>` : ""}
    <a class="btn btn--light" href="${attrHref(b.buttonUrl || "#top")}">${esc(b.button || "Get started")}</a>
  </div>
</section>`;
}

function navHtml(model) {
  const on = model.sections.enabled;
  const hero = model.hero;
  const links = [
    on.features && ["features", "Features"],
    on.pricing && ["pricing", "Pricing"],
    on.faq && ["faq", "FAQ"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);
  return `<nav class="nav" aria-label="Primary">
  <a class="brand" href="#top">${esc(model.meta.siteName || "Your product")}</a>
  <div class="nav-links">${links
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join("")}</div>
  <a class="btn btn--primary" href="#cta">${esc(hero.primaryCta || "Get started")}</a>
</nav>`;
}

function buildPage(model) {
  const on = model.sections.enabled;
  const sections = [];
  if (on.hero) sections.push(heroHtml(model));
  if (on.features) sections.push(featuresHtml(model));
  if (on.pricing) sections.push(pricingHtml(model));
  if (on.faq) sections.push(faqHtml(model));
  if (on.contact) sections.push(contactHtml(model));
  if (on.cta) sections.push(ctaHtml(model));

  const body = `<div class="ln ln--${esc(model.design.template)}">
${navHtml(model)}
<main id="top">
${sections.join("\n")}
</main>
<footer class="footer"><span>${esc(model.footer.text)}</span></footer>
</div>`;

  return pageShell(model, body);
}

/** Wrap the page in the shared <html>/<head> shell. */
function pageShell(model, body) {
  const title = model.meta.siteName || "Landing page";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
${buildSeoMeta({
  title,
  description: model.hero?.subheading || model.meta.tagline,
  image: model.hero?.imageUrl,
  type: "website",
})}
${fontLink(model.design)}
<style>
${tokensCss(model.design)}
${LANDING_CSS}
</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function generateLandingSite(model = defaultLanding) {
  const files = { "index.html": buildPage(model) };
  files["README.md"] = `# ${model.meta.siteName || "Landing page"}

A landing page generated with [Naytak Generator](https://example.com).

## Run it

Just open \`index.html\` in a browser, or serve the folder:

\`\`\`bash
npx serve .
\`\`\`

The page is fully self-contained — no build step, database, or API required.
`;
  return files;
}

/** Human-readable description of what will be generated. */
export function describeLanding(model) {
  const on = model.sections.enabled;
  const sectionCount = Object.values(on).filter(Boolean).length;
  return `${model.meta.siteName || "Untitled landing"} · ${
    model.design.template
  } template · ${model.design.theme} theme · ${
    model.design.font
  } — ${sectionCount} section(s)`;
}

/* ------------------------------------------------------------------ */
/* Shared CSS — mirrors src/preview/landing.css                        */
/* ------------------------------------------------------------------ */
const LANDING_CSS = `
*{box-sizing:border-box}
body{margin:0;background:var(--ln-bg)}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
.ln{background:var(--ln-bg);color:var(--ln-text);font-family:var(--ln-font);line-height:1.6;min-height:100vh;display:flex;flex-direction:column}
.ln .container{width:min(1120px,100% - 48px);margin:0 auto}
.ln .container--narrow{width:min(820px,100% - 48px)}

/* Nav */
.nav{display:flex;align-items:center;gap:20px;padding:18px max(24px,calc((100% - 1120px)/2));position:sticky;top:0;z-index:10;border-bottom:1px solid var(--ln-border);background:color-mix(in srgb,var(--ln-bg) 88%,transparent);backdrop-filter:blur(8px)}
.brand{font-weight:800;font-size:19px;letter-spacing:-0.02em;margin-right:auto}
.nav-links{display:flex;gap:4px}
.nav-links a{padding:8px 12px;border-radius:10px;font-size:14px;font-weight:600;color:var(--ln-muted);transition:color .15s,background .15s}
.nav-links a:hover{color:var(--ln-text);background:var(--ln-surface)}

/* Buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;font-family:inherit;font-size:15px;font-weight:700;line-height:1;padding:13px 22px;border-radius:999px;border:1px solid transparent;cursor:pointer;transition:transform .12s,box-shadow .15s}
.btn:hover{transform:translateY(-1px)}
.btn--primary{background:var(--ln-primary);color:#fff;box-shadow:0 8px 20px -8px color-mix(in srgb,var(--ln-primary) 70%,transparent)}
.btn--ghost{background:transparent;color:var(--ln-text);border-color:var(--ln-border)}
.btn--ghost:hover{background:var(--ln-surface)}
.btn--block{display:flex;width:100%}
.btn--light{background:#fff;color:var(--ln-primary)}

/* Hero */
.hero{padding:72px 0 84px}
.hero-inner{display:flex;flex-direction:column;align-items:center;text-align:center;gap:40px}
.kicker{display:inline-block;margin:0 0 14px;padding:7px 14px;border-radius:999px;font-size:13px;font-weight:700;color:var(--ln-primary);background:color-mix(in srgb,var(--ln-primary) 12%,transparent)}
.hero h1{margin:0;font-size:clamp(34px,5.4vw,60px);line-height:1.08;letter-spacing:-0.03em;font-weight:800}
.hero-sub{margin:18px auto 0;max-width:640px;font-size:clamp(16px,2vw,19px);color:var(--ln-muted)}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:8px}
.hero-media{width:min(880px,100%)}
.hero-media img{width:100%;height:auto;border-radius:var(--ln-radius);border:1px solid var(--ln-border);box-shadow:0 30px 60px -30px color-mix(in srgb,var(--ln-text) 35%,transparent)}

/* Split */
.ln--split .hero{padding:84px 0 96px}
.ln--split .hero-inner{flex-direction:row;text-align:left;align-items:center;gap:56px}
.ln--split .hero-copy{flex:1.1;min-width:0}
.ln--split .hero-media{flex:1;min-width:0}
.ln--split .hero-sub{margin-left:0}
.ln--split .hero-actions{justify-content:flex-start}

/* Dark */
.ln--dark .hero{background:radial-gradient(60% 90% at 20% 0%,color-mix(in srgb,var(--ln-primary) 26%,transparent),transparent 60%),radial-gradient(50% 80% at 90% 20%,color-mix(in srgb,var(--ln-accent) 22%,transparent),transparent 60%),#0b1220;color:#e6ecf5;border-bottom:1px solid var(--ln-border);padding-top:88px;padding-bottom:96px}
.ln--dark .kicker{color:color-mix(in srgb,var(--ln-primary) 45%,#ffd9a8);background:rgba(255,255,255,.08)}
.ln--dark .hero-sub{color:#94a3b8}
.ln--dark .hero-media img{border-color:rgba(255,255,255,.14)}

/* Sections */
.section{padding:76px 0}
.section--surface{background:var(--ln-surface)}
.section-title{margin:0 0 10px;font-size:clamp(24px,3.2vw,34px);letter-spacing:-0.02em;font-weight:800;text-align:center}
.lead{text-align:center;max-width:620px;margin:0 auto 8px;color:var(--ln-muted)}

/* Features */
.features{margin-top:40px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.feature{background:var(--ln-bg);border:1px solid var(--ln-border);border-radius:var(--ln-radius);padding:26px;transition:transform .15s,box-shadow .2s}
.ln--split .feature,.ln--dark .feature{background:color-mix(in srgb,var(--ln-bg) 60%,transparent)}
.feature:hover{transform:translateY(-3px);box-shadow:0 16px 34px -22px color-mix(in srgb,var(--ln-text) 40%,transparent)}
.feature-icon{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:14px;color:var(--ln-primary);background:color-mix(in srgb,var(--ln-primary) 14%,transparent);margin-bottom:16px}
.feature-icon svg{width:24px;height:24px}
.feature h3{margin:0 0 8px;font-size:18px;font-weight:700}
.feature p{margin:0;color:var(--ln-muted);font-size:14.5px}

/* Pricing */
.plans{margin-top:40px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:stretch}
.plan{display:flex;flex-direction:column;background:var(--ln-bg);border:1px solid var(--ln-border);border-radius:var(--ln-radius);padding:28px}
.plan.is-hot{border-color:transparent;background:linear-gradient(160deg,color-mix(in srgb,var(--ln-primary) 8%,var(--ln-bg)),var(--ln-bg));box-shadow:0 0 0 2px var(--ln-primary),0 22px 44px -24px color-mix(in srgb,var(--ln-primary) 60%,transparent);position:relative}
.plan.is-hot::after{content:"Popular";position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:var(--ln-primary);color:#fff;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:5px 14px;border-radius:999px}
.plan-name{margin:0 0 6px;font-size:16px;font-weight:700}
.plan-price{display:flex;align-items:baseline;gap:6px;margin-bottom:18px}
.plan-price span{font-size:40px;font-weight:800;letter-spacing:-0.03em;line-height:1}
.plan-price em{font-style:normal;color:var(--ln-muted);font-size:14px}
.plan-features{list-style:none;margin:0 0 22px;padding:0;display:flex;flex-direction:column;gap:10px;flex:1}
.plan-features li{position:relative;padding-left:24px;font-size:14px}
.plan-features li::before{content:"";position:absolute;left:2px;top:7px;width:8px;height:8px;border-radius:50%;background:var(--ln-primary)}

/* FAQ */
.faq{margin-top:32px;display:flex;flex-direction:column;gap:12px}
.faq-item{background:var(--ln-bg);border:1px solid var(--ln-border);border-radius:14px;overflow:hidden}
.faq-item summary{cursor:pointer;list-style:none;padding:16px 20px;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary::after{content:"+";font-size:20px;font-weight:600;color:var(--ln-primary);line-height:1;transition:transform .15s}
.faq-item[open] summary::after{transform:rotate(45deg)}
.faq-item p{margin:0;padding:0 20px 18px;color:var(--ln-muted);font-size:14.5px}

/* Contact */
.contact{margin-top:32px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.contact-item{display:flex;flex-direction:column;gap:4px;background:var(--ln-bg);border:1px solid var(--ln-border);border-radius:14px;padding:18px 20px;text-align:center}
.contact-item strong{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--ln-muted)}
.contact-item span{font-weight:700;font-size:15px;word-break:break-word}

/* CTA */
.cta{padding:84px 0;background:radial-gradient(70% 120% at 50% 0%,color-mix(in srgb,var(--ln-accent) 24%,transparent),transparent 65%),linear-gradient(160deg,var(--ln-primary),color-mix(in srgb,var(--ln-primary) 55%,var(--ln-accent)));color:#fff}
.cta-inner{display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.cta h2{margin:0;font-size:clamp(26px,3.6vw,40px);letter-spacing:-0.02em;font-weight:800;max-width:640px}
.cta p{margin:0;color:rgba(255,255,255,.85);font-size:16px;max-width:560px}
.cta .btn{margin-top:8px}

/* Footer */
.footer{padding:26px 24px;text-align:center;color:var(--ln-muted);font-size:13px;border-top:1px solid var(--ln-border)}

@media (max-width:860px){
  .features,.plans{grid-template-columns:repeat(2,1fr)}
  .ln--split .hero-inner{flex-direction:column;text-align:center;gap:36px}
  .ln--split .hero-sub{margin-left:auto}
  .ln--split .hero-actions{justify-content:center}
  .nav-links{display:none}
}
@media (max-width:620px){
  .features,.plans,.contact{grid-template-columns:1fr}
}

/* ── Polish (mirrors src/preview/landing.css) ── */
.ln{scroll-behavior:smooth}
.nav{box-shadow:0 10px 24px -28px rgba(16,24,40,.55)}
.brand{display:inline-flex;align-items:center;gap:10px}
.brand::before{content:"";width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg,var(--ln-primary),var(--ln-accent));box-shadow:0 4px 10px -4px color-mix(in srgb,var(--ln-primary) 70%,transparent)}
.nav-links a:hover{background:color-mix(in srgb,var(--ln-primary) 10%,transparent);color:var(--ln-primary)}
.hero{position:relative}
.hero::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(560px 300px at 50% 0%,color-mix(in srgb,var(--ln-primary) 10%,transparent),transparent 70%)}
.ln--dark .hero::before{background:none}
.hero-inner,.hero-actions{position:relative}
.btn:focus-visible{outline:2px solid color-mix(in srgb,var(--ln-primary) 60%,transparent);outline-offset:3px}
.btn:active{transform:translateY(0) scale(.97)}
.btn--ghost:hover{border-color:color-mix(in srgb,var(--ln-primary) 45%,var(--ln-border));color:var(--ln-primary)}
.hero-media{position:relative}
.hero-media::before{content:"";position:absolute;inset:-10px;border-radius:calc(var(--ln-radius) + 12px);background:linear-gradient(135deg,color-mix(in srgb,var(--ln-primary) 28%,transparent),color-mix(in srgb,var(--ln-accent) 26%,transparent));filter:blur(26px);opacity:.5;z-index:-1}
.hero-media img{transition:transform .25s ease,box-shadow .25s ease}
.ln:hover .hero-media img{transform:translateY(-4px);box-shadow:0 34px 66px -30px color-mix(in srgb,var(--ln-text) 38%,transparent)}
.section-title{position:relative}
.section-title::after{content:"";display:block;width:48px;height:4px;border-radius:99px;margin:12px auto 0;background:linear-gradient(90deg,var(--ln-primary),var(--ln-accent))}
.feature{position:relative;overflow:hidden}
.feature::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--ln-primary),var(--ln-accent));opacity:0;transition:opacity .2s}
.feature:hover::before{opacity:1}
.feature-icon{transition:transform .2s ease;background:linear-gradient(135deg,color-mix(in srgb,var(--ln-primary) 18%,transparent),color-mix(in srgb,var(--ln-accent) 13%,transparent));box-shadow:0 8px 18px -10px color-mix(in srgb,var(--ln-primary) 70%,transparent)}
.feature:hover .feature-icon{transform:scale(1.06) rotate(-3deg)}
.plan{transition:transform .18s ease,box-shadow .2s ease}
.plan:hover{transform:translateY(-4px);box-shadow:0 18px 40px -28px color-mix(in srgb,var(--ln-text) 40%,transparent)}
.plan-price span{background:linear-gradient(120deg,var(--ln-text),color-mix(in srgb,var(--ln-text) 55%,var(--ln-primary)));-webkit-background-clip:text;background-clip:text;color:transparent}
.faq-item{transition:border-color .15s,box-shadow .15s}
.faq-item:hover{border-color:color-mix(in srgb,var(--ln-primary) 40%,var(--ln-border))}
.faq-item summary{border-radius:14px;transition:background .15s}
.faq-item summary:hover{background:color-mix(in srgb,var(--ln-primary) 6%,transparent)}
.faq-item[open]{box-shadow:0 14px 30px -26px color-mix(in srgb,var(--ln-text) 40%,transparent)}
.contact-item{transition:transform .16s ease,box-shadow .18s ease,border-color .16s ease}
.contact-item:hover{transform:translateY(-3px);box-shadow:0 14px 30px -24px color-mix(in srgb,var(--ln-text) 40%,transparent);border-color:color-mix(in srgb,var(--ln-primary) 30%,var(--ln-border))}
.contact-icon{width:40px;height:40px;margin:0 auto 8px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;color:var(--ln-primary);background:linear-gradient(135deg,color-mix(in srgb,var(--ln-primary) 16%,transparent),color-mix(in srgb,var(--ln-accent) 12%,transparent))}
.contact-icon svg{width:18px;height:18px}
.cta{position:relative;overflow:hidden}
.cta::before,.cta::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.12);pointer-events:none}
.cta::before{width:280px;height:280px;top:-150px;left:-90px}
.cta::after{width:220px;height:220px;bottom:-120px;right:-70px}
.cta-inner{position:relative}
.cta .btn--light::after{content:"→";margin-left:8px;transition:transform .15s ease}
.cta .btn--light:hover::after{transform:translateX(3px)}
.footer{border-top-color:color-mix(in srgb,var(--ln-border) 80%,transparent)}
`;
