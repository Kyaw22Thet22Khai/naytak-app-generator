import { getBlogDesignTokens, defaultBlog } from "../model/blog.js";
import { buildSeoMeta } from "./seoMeta.js";
import { FONTS } from "../data/design.js";

/**
 * Turn a blog requirement model into ready-to-run files.
 * Output: index.html (post list) + one page per post + README.md.
 * Each page is a self-contained HTML file (zero dependencies).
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

const SVG = {
  github:
    '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
  twitter:
    '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  linkedin:
    '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>',
  website:
    '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};

function socialIcon(platform) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${
    SVG[platform] || SVG.website
  }</svg>`;
}

function socialLinks(
  socials,
  listClass = "socials",
  itemClass = "social-link",
) {
  if (!socials?.length) return "";
  return `<div class="${listClass}">${socials
    .map(
      (s) =>
        `<a class="${itemClass}" href="${attrHref(s.url)}" target="_blank" rel="noopener" aria-label="Open ${s.platform}">${socialIcon(
          s.platform,
        )}</a>`,
    )
    .join("")}</div>`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return esc(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Convert plain text to paragraphs (blank lines separate paragraphs). */
function contentToHtml(content) {
  return (content || "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${esc(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function postSlug(post, i) {
  const s = (post.title || `post-${i + 1}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return s || `post-${i + 1}`;
}

function coverHtml(post, className) {
  const src = post.coverDataUrl || post.coverUrl;
  if (!src) return "";
  return `<img class="${className}" src="${attrHref(src)}" alt="" aria-hidden="true" />`;
}

function bannerHtml(model, className) {
  const src = model.meta.bannerDataUrl || model.meta.bannerUrl;
  if (!src) return "";
  return `<img class="${className}" src="${attrHref(src)}" alt="" aria-hidden="true" />`;
}

function tagsHtml(tags, className = "tags") {
  if (!tags?.length) return "";
  return `<div class="${className}">${tags
    .map((t) => `<span class="tag">${esc(t)}</span>`)
    .join("")}</div>`;
}

/** Wrap a page body in the shared <html>/<head> shell. */
function pageShell(model, title, css, body) {
  const font = FONTS.find((f) => f.name === model.design.font);
  const head = `<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
${buildSeoMeta({
  title,
  description: model.description || model.tagline,
  type: "website",
})}
${font ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link href="${font.url}" rel="stylesheet" />` : ""}
<style>${css}</style>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body>
${body}
</body>
</html>
`;
}

/** Shared index header (masthead) used by most templates. */
function masthead(model, { className = "", innerClass = "" } = {}) {
  const m = model.meta;
  const tagline = m.tagline
    ? `<p class="mh-tagline">${esc(m.tagline)}</p>`
    : "";
  const desc = m.description
    ? `<p class="mh-desc">${esc(m.description)}</p>`
    : "";
  return `<header class="masthead ${className}">
    <div class="masthead-inner ${innerClass}">
      <h1 class="mh-title"><a href="./index.html">${esc(m.title || "Untitled Blog")}</a></h1>
      ${tagline}
      ${desc}
      ${socialLinks(model.socials)}
    </div>
  </header>`;
}

function blogNav(model, current) {
  const m = model.meta;
  const isIndex = current === "index";
  return `<nav class="topbar">
    <a class="topbar-brand" href="./index.html">${esc(m.title || "Blog")}</a>
    ${isIndex ? "" : `<a class="topbar-back" href="../index.html">← Back to blog</a>`}
  </nav>`;
}

/** Post header used on article pages. */
function articleHeader(model, post, { className = "", innerClass = "" } = {}) {
  return `<header class="article-head ${className}">
    <div class="article-head-inner ${innerClass}">
      <time class="a-date">${formatDate(post.date)}</time>
      <h1 class="a-title">${esc(post.title)}</h1>
      ${tagsHtml(post.tags, "a-tags tags")}
    </div>
  </header>`;
}

function articleNav(prev, next) {
  const links = [];
  if (prev)
    links.push(
      `<a class="pager prev" href="posts/${prev.slug}.html">← ${esc(prev.title)}</a>`,
    );
  if (next)
    links.push(
      `<a class="pager next" href="posts/${next.slug}.html">${esc(next.title)} →</a>`,
    );
  return `<nav class="article-pager">${links.join("")}</nav>`;
}

/* ────────────────────────── Classic ────────────────────────── */

function renderIndexClassic(model) {
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const list = posts
    .map(
      (p) => `<article class="post">
        ${coverHtml(p, "post-cover")}
        <time class="post-date">${formatDate(p.date)}</time>
        <h2 class="post-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h2>
        ${p.excerpt ? `<p class="post-excerpt">${esc(p.excerpt)}</p>` : ""}
        ${tagsHtml(p.tags)}
        <a class="post-more" href="posts/${p.slug}.html">Read post →</a>
      </article>`,
    )
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "banner")}${masthead(model)}
  <main class="layout"><div class="posts">${list || "<p class='empty'>No posts yet.</p>"}</div></main>
  ${footer(model)}`;
  return pageShell(
    model,
    model.meta.title || "Blog",
    buildClassicCss(model),
    body,
  );
}

function renderPostClassic(model, post, i, total) {
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const body = `${blogNav(model, "post")}
  <main class="layout"><article class="article">
    ${articleHeader(model, post)}
    ${coverHtml(post, "a-cover")}
    <div class="a-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
    ${articleNav(prev, next)}
  </article></main>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${model.meta.title}`,
    buildClassicCss(model),
    body,
  );
}

function buildClassicCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.7}
a{color:var(--primary);text-decoration:none}a:hover{text-decoration:underline}.icon{width:18px;height:18px;display:block}
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;background:color-mix(in srgb,var(--surface) 85%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.topbar-brand{font-weight:700;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.banner{width:100%;max-width:760px;height:200px;object-fit:cover;display:block;border-radius:16px;margin:18px auto 0}
.masthead{text-align:center;padding:64px 24px 40px}.masthead-inner{max-width:720px;margin:0 auto}
.mh-title{margin:0 0 6px;font-size:clamp(1.8rem,5vw,2.6rem)}.mh-title a{color:var(--text)}
.mh-tagline{font-size:1.1rem;color:var(--primary);margin:0 0 12px}.mh-desc{color:var(--muted);max-width:560px;margin:0 auto 18px}
.socials{display:flex;justify-content:center;gap:10px;margin-top:6px}.social-link{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--surface);color:var(--muted);border:1px solid var(--border)}.social-link:hover{color:var(--primary);border-color:var(--primary);text-decoration:none}
.layout{max-width:720px;margin:0 auto;padding:16px 24px 56px}.posts{display:grid;gap:36px}
.post{padding-bottom:32px;border-bottom:1px solid var(--border)}.post:last-child{border-bottom:0}
.post-cover{width:100%;max-height:260px;object-fit:cover;border-radius:14px;margin-bottom:14px}
.post-date{display:block;font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}
.post-title{margin:0 0 8px;font-size:1.5rem}.post-title a{color:var(--text)}.post-title a:hover{color:var(--primary);text-decoration:none}
.post-excerpt{color:var(--muted);margin:0 0 12px}.post-more{font-weight:600;font-size:.92rem}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.tag{font-size:.78rem;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary) 12%,transparent);color:var(--primary);font-weight:600}
.article-head{padding:40px 0 8px;text-align:center}.a-date{color:var(--muted);text-transform:uppercase;font-size:.85rem;letter-spacing:.04em}
.a-title{margin:8px 0 12px;font-size:clamp(1.6rem,4.5vw,2.4rem);line-height:1.25}.a-tags{justify-content:center}
.a-cover{width:100%;max-height:320px;object-fit:cover;border-radius:14px;margin:18px 0}
.a-body{font-size:1.08rem}.a-body p{margin:0 0 18px}.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:600}
.footer{text-align:center;padding:28px 16px;border-top:1px solid var(--border);color:var(--muted);font-size:.9rem}
@media(max-width:600px){.banner{height:150px}.topbar{padding:10px 16px}.masthead{padding:44px 18px 28px}.layout{padding:12px 18px 48px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Magazine ───────────────────────── */

function renderIndexMagazine(model) {
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const [hero, ...rest] = posts;
  const heroHtml = hero
    ? `<article class="mz-hero">
        <a class="mz-hero-cover" href="posts/${hero.slug}.html">${coverHtml(hero, "mz-hero-img") || '<span class="mz-hero-img mz-fallback"></span>'}</a>
        <div class="mz-hero-body">
          <time class="mz-date">${formatDate(hero.date)}</time>
          <h2 class="mz-hero-title"><a href="posts/${hero.slug}.html">${esc(hero.title)}</a></h2>
          ${hero.excerpt ? `<p class="mz-hero-excerpt">${esc(hero.excerpt)}</p>` : ""}
          ${tagsHtml(hero.tags)}
        </div>
      </article>`
    : "";
  const grid = rest
    .map(
      (p) => `<article class="mz-card">
        <a href="posts/${p.slug}.html">${coverHtml(p, "mz-card-img") || '<span class="mz-card-img mz-fallback"></span>'}</a>
        <div class="mz-card-body">
          <time class="mz-date">${formatDate(p.date)}</time>
          <h3 class="mz-card-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h3>
          ${p.excerpt ? `<p class="mz-card-excerpt">${esc(p.excerpt)}</p>` : ""}
          ${tagsHtml(p.tags)}
        </div>
      </article>`,
    )
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "mz-banner")}${masthead(model)}
  <main class="mz-layout">
    ${heroHtml || "<p class='empty'>No posts yet.</p>"}
    ${grid ? `<div class="mz-grid">${grid}</div>` : ""}
  </main>
  ${footer(model)}`;
  return pageShell(
    model,
    model.meta.title || "Blog",
    buildMagazineCss(model),
    body,
  );
}

function renderPostMagazine(model, post, i, total) {
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const body = `${blogNav(model, "post")}
  <main class="mz-layout mz-article">
    ${articleHeader(model, post, { className: "mz-a-head", innerClass: "" })}
    ${coverHtml(post, "mz-a-cover")}
    <div class="mz-a-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
    ${articleNav(prev, next)}
  </main>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${model.meta.title}`,
    buildMagazineCss(model),
    body,
  );
}

function buildMagazineCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.65}
a{color:var(--primary);text-decoration:none}.icon{width:18px;height:18px;display:block}
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;background:color-mix(in srgb,var(--surface) 85%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.topbar-brand{font-weight:800;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.mz-banner{width:100%;height:240px;object-fit:cover;display:block}
.masthead{text-align:center;padding:60px 24px 36px;border-bottom:1px solid var(--border)}
.mh-title{margin:0 0 4px;font-size:clamp(2rem,6vw,3rem);letter-spacing:-.02em}.mh-title a{color:var(--text)}
.mh-tagline{font-size:1.15rem;color:var(--primary);margin:0 0 12px}.mh-desc{color:var(--muted);max-width:600px;margin:0 auto 16px}
.socials{display:flex;justify-content:center;gap:10px}.social-link{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--surface);color:var(--muted);border:1px solid var(--border)}.social-link:hover{color:var(--primary);border-color:var(--primary);text-decoration:none}
.mz-layout{max-width:1080px;margin:0 auto;padding:28px 24px 56px}
.mz-hero{display:grid;grid-template-columns:1.1fr 1fr;gap:24px;align-items:center;margin-bottom:40px;padding-bottom:32px;border-bottom:1px solid var(--border)}
.mz-hero-img{width:100%;height:340px;object-fit:cover;border-radius:16px}.mz-fallback{display:block;background:linear-gradient(135deg,var(--primary),var(--accent));border-radius:16px}
.mz-date{display:block;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}
.mz-hero-title{margin:0 0 10px;font-size:clamp(1.5rem,3.5vw,2.2rem);line-height:1.2}.mz-hero-title a{color:var(--text)}
.mz-hero-excerpt{color:var(--muted);margin:0 0 14px}
.mz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.mz-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.mz-card-img{width:100%;height:180px;object-fit:cover}.mz-card-body{padding:16px}
.mz-card-title{margin:0 0 8px;font-size:1.15rem;line-height:1.3}.mz-card-title a{color:var(--text)}.mz-card-title a:hover{color:var(--primary);text-decoration:none}
.mz-card-excerpt{color:var(--muted);font-size:.95rem;margin:0 0 12px}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font-size:.75rem;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary) 12%,transparent);color:var(--primary);font-weight:600}
.mz-article{max-width:760px}.mz-a-head{padding:36px 0 8px;text-align:center}.a-title{margin:8px 0 12px;font-size:clamp(1.6rem,4.5vw,2.4rem);line-height:1.25}.a-date{color:var(--muted);text-transform:uppercase;font-size:.85rem;letter-spacing:.04em}.a-tags{justify-content:center}
.mz-a-cover{width:100%;max-height:340px;object-fit:cover;border-radius:14px;margin:18px 0}.mz-a-body{font-size:1.08rem}.mz-a-body p{margin:0 0 18px}
.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:600}
.footer{text-align:center;padding:28px 16px;border-top:1px solid var(--border);color:var(--muted);font-size:.9rem}
@media(max-width:820px){.mz-hero{grid-template-columns:1fr}.mz-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.mz-banner{height:160px}.mz-grid{grid-template-columns:1fr}.topbar{padding:10px 16px}.mz-layout{padding:16px 18px 48px}.mz-hero-img{height:220px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Minimal ────────────────────────── */

function renderIndexMinimal(model) {
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const list = posts
    .map(
      (p) => `<article class="mn-post">
        <div class="mn-post-meta"><time>${formatDate(p.date)}</time><span class="mn-dot">·</span><span class="mn-tags">${(p.tags || []).join(" · ") || "note"}</span></div>
        <h2 class="mn-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h2>
        ${p.excerpt ? `<p class="mn-excerpt">${esc(p.excerpt)}</p>` : ""}
      </article>`,
    )
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "mn-banner")}
  <header class="mn-head">
    <h1 class="mn-head-title">${esc(model.meta.title || "Untitled Blog")}</h1>
    ${model.meta.tagline ? `<p class="mn-head-tagline">${esc(model.meta.tagline)}</p>` : ""}
    ${socialLinks(model.socials, "mn-socials", "mn-social")}
  </header>
  <main class="mn-layout">${list || "<p class='empty'>No posts yet.</p>"}</main>
  ${footer(model)}`;
  return pageShell(
    model,
    model.meta.title || "Blog",
    buildMinimalCss(model),
    body,
  );
}

function renderPostMinimal(model, post, i, total) {
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const body = `${blogNav(model, "post")}
  <main class="mn-layout">
    <article class="mn-article">
      <time class="mn-date">${formatDate(post.date)}</time>
      <h1 class="mn-title">${esc(post.title)}</h1>
      ${tagsHtml(post.tags, "mn-tags tags")}
      <div class="mn-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
      ${articleNav(prev, next)}
    </article>
  </main>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${model.meta.title}`,
    buildMinimalCss(model),
    body,
  );
}

function buildMinimalCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.75}
a{color:var(--primary);text-decoration:none}.icon{width:18px;height:18px;display:block}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 24px;max-width:720px;margin:0 auto}
.topbar-brand{font-weight:700;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.mn-banner{width:100%;max-width:720px;height:160px;object-fit:cover;display:block;border-radius:10px;margin:16px auto 0}
.mn-head{max-width:720px;margin:40px auto 0;padding:0 24px}.mn-head-title{font-size:clamp(2rem,6vw,3rem);letter-spacing:-.03em;margin:0 0 8px}
.mn-head-tagline{color:var(--muted);font-size:1.05rem;margin:0 0 18px}.mn-socials{display:flex;gap:10px}.mn-social{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--muted);border:1px solid var(--border)}.mn-social:hover{color:var(--primary);border-color:var(--primary);text-decoration:none}
.mn-layout{max-width:720px;margin:0 auto;padding:36px 24px 56px}
.mn-post{margin-bottom:40px;padding-bottom:36px;border-bottom:1px solid var(--border)}
.mn-post-meta{display:flex;gap:8px;align-items:center;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}.mn-dot{opacity:.6}
.mn-title{margin:0 0 8px;font-size:1.45rem;line-height:1.3}.mn-title a{color:var(--text)}.mn-title a:hover{color:var(--primary);text-decoration:none}
.mn-excerpt{color:var(--muted);margin:0}
.mn-article .mn-date{color:var(--muted);font-size:.85rem;text-transform:uppercase;letter-spacing:.05em}.mn-article .mn-title{font-size:clamp(1.7rem,5vw,2.4rem);margin:8px 0 14px}
.mn-tags{margin:0 0 20px}.mn-body{font-size:1.08rem}.mn-body p{margin:0 0 18px}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font-size:.75rem;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary) 12%,transparent);color:var(--primary);font-weight:600}
.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:600}
.footer{text-align:center;padding:28px 16px;color:var(--muted);font-size:.9rem}
@media(max-width:560px){.mn-banner{height:120px}.topbar{padding:14px 18px}.mn-head{margin-top:24px;padding:0 18px}.mn-layout{padding:24px 18px 48px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Sidebar ────────────────────────── */

function renderIndexSidebar(model) {
  const m = model.meta;
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const list = posts
    .map(
      (p) => `<article class="sb-post">
        ${coverHtml(p, "sb-cover")}
        <div class="sb-body">
          <time class="sb-date">${formatDate(p.date)}</time>
          <h2 class="sb-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h2>
          ${p.excerpt ? `<p class="sb-excerpt">${esc(p.excerpt)}</p>` : ""}
          ${tagsHtml(p.tags)}
        </div>
      </article>`,
    )
    .join("");
  const avatar =
    m.avatarDataUrl || m.avatarUrl
      ? `<img class="sb-avatar" src="${attrHref(m.avatarDataUrl || m.avatarUrl)}" alt="${esc(m.author)}" />`
      : `<div class="sb-avatar sb-avatar-fallback">${esc((m.author || "A")[0].toUpperCase())}</div>`;
  const recent = posts
    .slice(0, 5)
    .map((p) => `<li><a href="posts/${p.slug}.html">${esc(p.title)}</a></li>`)
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "sb-banner")}
  <header class="sb-masthead"><h1 class="sb-mh-title">${esc(m.title || "Untitled Blog")}</h1>${m.tagline ? `<p class="sb-mh-tagline">${esc(m.tagline)}</p>` : ""}</header>
  <div class="sb-wrap">
    <main class="sb-main">${list || "<p class='empty'>No posts yet.</p>"}</main>
    <aside class="sb-aside">
      <div class="sb-card">
        ${avatar}
        <h3 class="sb-card-title">${esc(m.author || "Author")}</h3>
        ${m.description ? `<p class="sb-card-text">${esc(m.description)}</p>` : ""}
        ${socialLinks(model.socials, "sb-socials", "sb-social")}
      </div>
      ${recent ? `<div class="sb-card"><h3 class="sb-card-title">Recent posts</h3><ul class="sb-recent">${recent}</ul></div>` : ""}
    </aside>
  </div>
  ${footer(model)}`;
  return pageShell(model, m.title || "Blog", buildSidebarCss(model), body);
}

function renderPostSidebar(model, post, i, total) {
  const m = model.meta;
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const recent = model.posts
    .map((p, j) => ({ ...p, slug: postSlug(p, j) }))
    .filter((_, j) => j !== i)
    .slice(0, 4)
    .map((p) => `<li><a href="posts/${p.slug}.html">${esc(p.title)}</a></li>`)
    .join("");
  const body = `${blogNav(model, "post")}
  <div class="sb-wrap">
    <main class="sb-main">
      <article class="sb-article">
        <time class="sb-date">${formatDate(post.date)}</time>
        <h1 class="sb-a-title">${esc(post.title)}</h1>
        ${tagsHtml(post.tags)}
        ${coverHtml(post, "sb-a-cover")}
        <div class="sb-a-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
        ${articleNav(prev, next)}
      </article>
    </main>
    <aside class="sb-aside">
      <div class="sb-card"><h3 class="sb-card-title">About</h3><p class="sb-card-text">${esc(m.description || m.title || "")}</p></div>
      ${recent ? `<div class="sb-card"><h3 class="sb-card-title">More posts</h3><ul class="sb-recent">${recent}</ul></div>` : ""}
    </aside>
  </div>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${m.title}`,
    buildSidebarCss(model),
    body,
  );
}

function buildSidebarCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.7}
a{color:var(--primary);text-decoration:none}.icon{width:18px;height:18px;display:block}
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;background:color-mix(in srgb,var(--surface) 85%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.topbar-brand{font-weight:700;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.sb-banner{width:100%;max-width:1080px;height:200px;object-fit:cover;display:block;margin:0 auto}
.sb-masthead{padding:44px 24px 20px;max-width:1080px;margin:0 auto}.sb-mh-title{margin:0 0 4px;font-size:clamp(1.8rem,5vw,2.5rem)}.sb-mh-tagline{color:var(--primary);margin:0}
.sb-wrap{display:grid;grid-template-columns:1fr 300px;gap:40px;max-width:1080px;margin:0 auto;padding:8px 24px 56px}
.sb-post{display:grid;grid-template-columns:180px 1fr;gap:18px;padding:20px 0;border-bottom:1px solid var(--border)}.sb-post:last-child{border-bottom:0}
.sb-cover{width:180px;height:120px;object-fit:cover;border-radius:10px}.sb-date{display:block;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}
.sb-title{margin:0 0 8px;font-size:1.3rem}.sb-title a{color:var(--text)}.sb-title a:hover{color:var(--primary);text-decoration:none}
.sb-excerpt{color:var(--muted);margin:0 0 10px}
.sb-aside{display:flex;flex-direction:column;gap:16px}.sb-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px}
.sb-avatar{width:72px;height:72px;border-radius:50%;object-fit:cover;display:block;margin-bottom:12px}.sb-avatar-fallback{display:grid;place-items:center;font-size:30px;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--primary),var(--accent))}
.sb-card-title{margin:0 0 8px;font-size:1.05rem}.sb-card-text{color:var(--muted);font-size:.92rem;margin:0 0 12px}
.sb-socials{display:flex;gap:8px}.sb-social{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--bg);color:var(--muted);border:1px solid var(--border)}.sb-social:hover{color:var(--primary);border-color:var(--primary);text-decoration:none}
.sb-recent{margin:0;padding-left:18px;color:var(--muted);font-size:.92rem}.sb-recent li{margin:6px 0}
.sb-article .sb-date{color:var(--muted)}.sb-a-title{margin:6px 0 12px;font-size:clamp(1.6rem,4.5vw,2.3rem);line-height:1.25}
.sb-a-cover{width:100%;max-height:320px;object-fit:cover;border-radius:14px;margin:16px 0}.sb-a-body{font-size:1.08rem}.sb-a-body p{margin:0 0 18px}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font-size:.75rem;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary) 12%,transparent);color:var(--primary);font-weight:600}
.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:600}
.footer{text-align:center;padding:28px 16px;border-top:1px solid var(--border);color:var(--muted);font-size:.9rem}
@media(max-width:860px){.sb-wrap{grid-template-columns:1fr}.sb-aside{order:-1}.sb-aside .sb-card{display:none}}
@media(max-width:600px){.sb-banner{height:150px}.sb-post{grid-template-columns:1fr}.sb-cover{width:100%;height:160px}.topbar{padding:10px 16px}.sb-wrap{padding:8px 18px 48px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Journal ────────────────────────── */

function renderIndexJournal(model) {
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const entries = posts
    .map(
      (p, idx) => `<article class="jr-entry">
        <div class="jr-num">${String(posts.length - idx).padStart(2, "0")}</div>
        <div class="jr-main">
          <time class="jr-date">${formatDate(p.date)}</time>
          <h2 class="jr-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h2>
          ${p.excerpt ? `<p class="jr-excerpt">${esc(p.excerpt)}</p>` : ""}
          ${tagsHtml(p.tags)}
        </div>
      </article>`,
    )
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "jr-banner")}${masthead(model)}
  <main class="jr-layout"><div class="jr-list">${entries || "<p class='empty'>No posts yet.</p>"}</div></main>
  ${footer(model)}`;
  return pageShell(
    model,
    model.meta.title || "Blog",
    buildJournalCss(model),
    body,
  );
}

function renderPostJournal(model, post, i, total) {
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const body = `${blogNav(model, "post")}
  <main class="jr-layout"><article class="jr-article">
    ${articleHeader(model, post)}
    ${coverHtml(post, "jr-cover")}
    <div class="jr-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
    ${articleNav(prev, next)}
  </article></main>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${model.meta.title}`,
    buildJournalCss(model),
    body,
  );
}

function buildJournalCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.7}
a{color:var(--primary);text-decoration:none}.icon{width:18px;height:18px;display:block}
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;background:color-mix(in srgb,var(--surface) 85%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.topbar-brand{font-weight:700;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.jr-banner{width:100%;max-width:720px;height:200px;object-fit:cover;display:block;border-radius:14px;margin:18px auto 0}
.masthead{text-align:center;padding:56px 24px 32px}.masthead-inner{max-width:720px;margin:0 auto}
.mh-title{margin:0 0 6px;font-size:clamp(1.8rem,5vw,2.6rem)}.mh-title a{color:var(--text)}
.mh-tagline{font-size:1.1rem;color:var(--primary);margin:0 0 12px}.mh-desc{color:var(--muted);max-width:560px;margin:0 auto 18px}
.socials{display:flex;justify-content:center;gap:10px}.social-link{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--surface);color:var(--muted);border:1px solid var(--border)}.social-link:hover{color:var(--primary);border-color:var(--primary);text-decoration:none}
.jr-layout{max-width:760px;margin:0 auto;padding:16px 24px 56px}
.jr-list{position:relative}.jr-list::before{content:"";position:absolute;left:24px;top:8px;bottom:8px;width:2px;background:var(--border)}
.jr-entry{position:relative;display:grid;grid-template-columns:48px 1fr;gap:18px;padding:20px 0 28px}
.jr-num{position:relative;z-index:1;width:48px;height:48px;border-radius:50%;background:var(--surface);border:1px solid var(--border);display:grid;place-items:center;font-weight:700;color:var(--primary)}
.jr-date{display:block;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}
.jr-title{margin:0 0 8px;font-size:1.35rem}.jr-title a{color:var(--text)}.jr-title a:hover{color:var(--primary);text-decoration:none}
.jr-excerpt{color:var(--muted);margin:0 0 10px}
.jr-article .jr-date{color:var(--muted)}.jr-cover{width:100%;max-height:320px;object-fit:cover;border-radius:14px;margin:16px 0}
.article-head{padding:32px 0 8px}.a-title{margin:8px 0 12px;font-size:clamp(1.6rem,4.5vw,2.3rem);line-height:1.25}.jr-body{font-size:1.08rem}.jr-body p{margin:0 0 18px}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font-size:.75rem;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary) 12%,transparent);color:var(--primary);font-weight:600}
.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:600}
.footer{text-align:center;padding:28px 16px;border-top:1px solid var(--border);color:var(--muted);font-size:.9rem}
@media(max-width:560px){.jr-banner{height:150px}.jr-list::before{left:16px}.jr-entry{grid-template-columns:32px 1fr;gap:12px}.jr-num{width:32px;height:32px;font-size:.85rem}.topbar{padding:10px 16px}.jr-layout{padding:12px 18px 48px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Studio ─────────────────────────── */

function renderIndexStudio(model) {
  const posts = model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i) }))
    .reverse();
  const list = posts
    .map(
      (p) => `<article class="st-post">
        <a class="st-cover-link" href="posts/${p.slug}.html">${coverHtml(p, "st-cover") || '<span class="st-cover st-fallback"></span>'}</a>
        <div class="st-body">
          <time class="st-date">${formatDate(p.date)}</time>
          <h2 class="st-title"><a href="posts/${p.slug}.html">${esc(p.title)}</a></h2>
          ${p.excerpt ? `<p class="st-excerpt">${esc(p.excerpt)}</p>` : ""}
          ${tagsHtml(p.tags, "st-tags")}
        </div>
      </article>`,
    )
    .join("");
  const body = `${blogNav(model, "index")}${bannerHtml(model, "st-banner")}${masthead(model, { className: "st-masthead", innerClass: "st-mh-inner" })}
  <main class="st-layout">${list || "<p class='empty'>No posts yet.</p>"}</main>
  ${footer(model)}`;
  return pageShell(
    model,
    model.meta.title || "Blog",
    buildStudioCss(model),
    body,
  );
}

function renderPostStudio(model, post, i, total) {
  const prev =
    i > 0
      ? {
          slug: postSlug(model.posts[i - 1], i - 1),
          title: model.posts[i - 1].title,
        }
      : null;
  const next =
    i < total - 1
      ? {
          slug: postSlug(model.posts[i + 1], i + 1),
          title: model.posts[i + 1].title,
        }
      : null;
  const body = `${blogNav(model, "post")}
  <main class="st-layout st-article">
    ${articleHeader(model, post, { className: "st-a-head", innerClass: "" })}
    ${coverHtml(post, "st-a-cover")}
    <div class="st-a-body">${contentToHtml(post.content) || "<p>No content yet.</p>"}</div>
    ${articleNav(prev, next)}
  </main>
  ${footer(model)}`;
  return pageShell(
    model,
    `${post.title} · ${model.meta.title}`,
    buildStudioCss(model),
    body,
  );
}

function buildStudioCss(model) {
  const t = getBlogDesignTokens(model.design);
  return `:root{--primary:${t["--pf-primary"]};--accent:${t["--pf-accent"]};--bg:${t["--pf-bg"]};--surface:${t["--pf-surface"]};--text:${t["--pf-text"]};--muted:${t["--pf-muted"]};--border:${t["--pf-border"]};--font:${t["--pf-font"]};}
*{box-sizing:border-box}body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.7}
a{color:var(--primary);text-decoration:none}.icon{width:18px;height:18px;display:block}
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 28px;background:color-mix(in srgb,var(--surface) 80%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--border)}
.topbar-brand{font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--text)}.topbar-back{font-size:.9rem;color:var(--muted)}
.st-banner{width:100%;height:260px;object-fit:cover;display:block}
.st-masthead{text-align:center;padding:72px 24px 44px;position:relative}.st-mh-inner{max-width:760px;margin:0 auto}
.mh-title{margin:0 0 10px;font-size:clamp(2.4rem,8vw,4.2rem);line-height:1;letter-spacing:-.03em;text-transform:uppercase}.mh-title a{color:var(--text)}
.mh-tagline{font-size:1.25rem;color:var(--primary);margin:0 0 16px}.mh-desc{color:var(--muted);max-width:600px;margin:0 auto 22px}
.socials{display:flex;justify-content:center;gap:12px}.social-link{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--muted);border:1px solid var(--border)}.social-link:hover{color:var(--primary);border-color:var(--primary);text-decoration:none;transform:translateY(-2px)}
.st-layout{max-width:880px;margin:0 auto;padding:16px 24px 64px}
.st-post{display:grid;grid-template-columns:1fr 1.2fr;gap:28px;align-items:center;padding:28px 0;border-bottom:1px solid var(--border)}.st-post:last-child{border-bottom:0}
.st-cover{width:100%;height:240px;object-fit:cover;border-radius:16px;display:block}.st-fallback{display:block;background:linear-gradient(135deg,var(--primary),var(--accent))}
.st-date{display:block;font-size:.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px}
.st-title{margin:0 0 10px;font-size:clamp(1.4rem,3.5vw,2rem);line-height:1.15}.st-title a{color:var(--text)}.st-title a:hover{color:var(--primary);text-decoration:none}
.st-excerpt{color:var(--muted);margin:0 0 14px}
.st-article{max-width:760px}.st-a-head{text-align:center;padding:48px 0 8px}.a-title{margin:8px 0 14px;font-size:clamp(1.8rem,5vw,3rem);line-height:1.1;text-transform:uppercase}.a-date{color:var(--muted);text-transform:uppercase;font-size:.85rem;letter-spacing:.06em}.a-tags{justify-content:center}
.st-a-cover{width:100%;max-height:380px;object-fit:cover;border-radius:16px;margin:20px 0}.st-a-body{font-size:1.1rem}.st-a-body p{margin:0 0 20px}
.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font-size:.75rem;padding:4px 12px;border-radius:999px;background:color-mix(in srgb,var(--primary) 14%,transparent);color:var(--primary);font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.article-pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--border)}.pager{max-width:45%;font-weight:700}
.footer{text-align:center;padding:28px 16px;border-top:1px solid var(--border);color:var(--muted);font-size:.9rem}
@media(max-width:760px){.st-banner{height:180px}.st-post{grid-template-columns:1fr}.st-cover{height:200px}.topbar{padding:12px 18px}.st-masthead{padding:48px 18px 32px}.st-layout{padding:12px 18px 48px}.article-pager{flex-direction:column}.pager{max-width:100%}}
`;
}

/* ────────────────────────── Shared bits ────────────────────── */

function footer(model) {
  return `<footer class="footer">© ${new Date().getFullYear()} ${esc(
    model.meta.author || model.meta.title || "Blog",
  )}. Built with Naytak Generator.</footer>`;
}

const RENDERERS = {
  classic: { index: renderIndexClassic, post: renderPostClassic },
  magazine: { index: renderIndexMagazine, post: renderPostMagazine },
  minimal: { index: renderIndexMinimal, post: renderPostMinimal },
  sidebar: { index: renderIndexSidebar, post: renderPostSidebar },
  journal: { index: renderIndexJournal, post: renderPostJournal },
  studio: { index: renderIndexStudio, post: renderPostStudio },
};

/** Generate a blog site: index.html + one page per post + README.md. */
export function generateBlogSite(model = defaultBlog) {
  const renderer = RENDERERS[model.design.template] || RENDERERS.classic;
  const files = { "index.html": renderer.index(model) };
  const total = model.posts.length;
  model.posts.forEach((post, i) => {
    files[`posts/${postSlug(post, i)}.html`] = renderer.post(
      model,
      post,
      i,
      total,
    );
  });
  files["README.md"] = `# ${model.meta.title || "Blog"}

A blog generated with [Naytak Generator](https://example.com).

## Run it

Just open \`index.html\` in a browser, or serve the folder:

\`\`\`bash
npx serve .
\`\`\`

The site is fully self-contained — no build step or dependencies required.
`;
  return files;
}

/** Human-readable description of what will be generated. */
export function describeBlog(model) {
  return `${model.meta.title || "Untitled blog"} · ${
    model.design.template
  } template · ${model.design.theme} theme · ${model.design.font} — ${
    model.posts.length
  } post(s)`;
}
