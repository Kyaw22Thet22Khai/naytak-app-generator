import { defaultDocs, markdownToHtml, esc } from "../model/docs.js";
import { buildSeoMeta } from "./seoMeta.js";
import { FONTS } from "../data/design.js";
import { ICONS } from "../data/websiteDesign.js";

/**
 * Turn a docs requirement model into a ready-to-run static site.
 * Output: ONE self-contained index.html (all articles embedded, client-side
 * navigation + search, no DB/API/build) + README.md. Mirrors the live preview.
 */

function iconHtml(id) {
  const icon = ICONS.find((i) => i.id === id) || ICONS[0];
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon.paths
    .map((d) => `<path d="${d}"/>`)
    .join("")}</svg>`;
}

function tokensCss(design) {
  const dark = design?.theme === "dark";
  return `:root{
--dc-primary:${design?.primary || "#f97316"};
--dc-accent:${design?.accent || "#f43f5e"};
--dc-bg:${dark ? "#0b1220" : "#ffffff"};
--dc-surface:${dark ? "#111a2c" : "#f6f8fc"};
--dc-surface-2:${dark ? "#16213a" : "#eef2f9"};
--dc-text:${dark ? "#e6ecf5" : "#0f172a"};
--dc-muted:${dark ? "#94a3b8" : "#64748b"};
--dc-border:${dark ? "#263450" : "#e2e8f0"};
--dc-font:'${design?.font || "Inter"}',sans-serif;
--dc-radius:14px;
--dc-shadow:0 20px 50px rgba(16,24,40,.18);
}`;
}

function fontLink(design) {
  const font = FONTS.find((f) => f.name === design?.font);
  if (!font) return "";
  return `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${font.url}" rel="stylesheet" />`;
}

/** Serialize the model into the JS data object embedded in the page. */
function dataScript(model) {
  const cats = (model.categories || []).map((cat) => ({
    name: cat.name || "Category",
    icon: cat.icon || "book",
    iconSvg: iconHtml(cat.icon || "book"),
    items: (cat.articles || []).map((a) => ({
      title: a.title || "Untitled",
      excerpt: a.excerpt || "",
      updated: a.updated || "",
      html: markdownToHtml(a.content),
      search: `${a.title} ${a.excerpt} ${a.content}`.toLowerCase(),
    })),
  }));

  const data = JSON.stringify({ cats, opts: model });
  // </script> inside article content would break the page — neutralise it.
  const safe = data.replace(/<\/script/gi, "<\\/script");
  return `<script id="docs-data" type="application/json">${safe}</script>`;
}

/** The small vanilla runtime that powers nav, search, TOC and pager. */
const RUNTIME_JS = `
(function () {
  var data = JSON.parse(document.getElementById("docs-data").textContent);
  var cats = data.cats;
  var opts = data.opts;
  var flat = [];

  var root = document.getElementById("dc-root");
  var template = root.className.indexOf("dc--topnav") !== -1 ? "topnav"
    : root.className.indexOf("dc--minimal") !== -1 ? "minimal"
    : "sidebar";
  var current = 0;
  var query = "";

  function navHtml() {
    var html = "";
    cats.forEach(function (cat) {
      html += '<div class="dc-nav-cat"><div class="dc-nav-cat-head">'
        + cat.iconSvg + '<span>' + cat.name + '</span></div><ul>';
      cat.items.forEach(function (item, i) {
        html += '<li><button type="button" class="dc-nav-link" data-i="' + item.index
          + '" onclick="window.__docsView && __docsView(' + item.index + ')">'
          + item.title + '</button></li>';
      });
      html += '</ul></div>';
    });
    return html;
  }

  // Attach icon svg + global index to each item.
  cats.forEach(function (cat) {
    cat.items.forEach(function (item, i) {
      item.index = flat.length;
      flat.push({ cat: cat, item: item });
    });
  });

  var sideNav = document.getElementById("sideNav");
  var browsePanel = document.getElementById("browsePanel");
  var viewer = document.getElementById("viewer");
  var tocEl = document.getElementById("toc");
  var pagerEl = document.getElementById("pager");
  var searchInput = document.getElementById("searchInput");
  var searchResults = document.getElementById("searchResults");
  var menuToggle = document.getElementById("menuToggle");
  var searchWrap = document.getElementById("searchWrap");

  function renderNav() {
    var h = navHtml();
    if (sideNav) sideNav.innerHTML = h;
    if (browsePanel) browsePanel.innerHTML = h;
    var links = root.querySelectorAll(".dc-nav-link");
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("active", Number(links[i].getAttribute("data-i")) === current);
    }
  }

  function renderToc() {
    if (!tocEl) return;
    if (!opts.toc.enabled) { tocEl.innerHTML = ""; return; }
    var hs = viewer.querySelectorAll("h2, h3");
    var html = '<p>On this page</p><ul>';
    var n = 0;
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      h.id = "dc-h" + n;
      html += '<li><a class="dc-toc-link dc-toc-' + h.tagName.toLowerCase()
        + '" href="#dc-h' + n + '">' + h.textContent + '</a></li>';
      n++;
    }
    html += '</ul>';
    tocEl.innerHTML = hs.length ? html : "";
  }

  function renderPager() {
    if (!pagerEl) return;
    if (!opts.prevNext.enabled || flat.length < 2) { pagerEl.innerHTML = ""; return; }
    var prev = current > 0
      ? '<button type="button" class="dc-pager-prev" onclick="__docsView(' + (current - 1) + ')"><small>&larr; Previous</small><strong>' + flat[current - 1].item.title + '</strong></button>'
      : '<span></span>';
    var next = current < flat.length - 1
      ? '<button type="button" class="dc-pager-next" onclick="__docsView(' + (current + 1) + ')"><small>Next &rarr;</small><strong>' + flat[current + 1].item.title + '</strong></button>'
      : '<span></span>';
    pagerEl.innerHTML = prev + next;
  }

  function view(i) {
    if (i < 0 || i >= flat.length) return;
    current = i;
    var a = flat[i].item;
    var meta = '<span>' + flat[i].cat.name + '</span>'
      + (a.updated ? '<span>&middot; Updated ' + a.updated + '</span>' : '');
    viewer.innerHTML = '<header class="dc-article-head"><h1>' + a.title
      + '</h1><p class="dc-article-meta">' + meta + '</p></header>'
      + '<div class="dc-body">' + a.html + '</div>';
    document.title = a.title + " · " + (opts.meta.title || "Docs");
    renderNav();
    renderToc();
    renderPager();
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    if (root.classList) root.classList.remove("menu-open");
    window.scrollTo(0, 0);
  }

  function runSearch() {
    var q = searchInput.value.trim().toLowerCase();
    query = q;
    if (!q) { searchResults.innerHTML = ""; searchResults.style.display = "none"; return; }
    var hits = [];
    for (var i = 0; i < flat.length; i++) {
      if (flat[i].item.search.indexOf(q) !== -1) hits.push(flat[i]);
    }
    if (!hits.length) {
      searchResults.innerHTML = '<div class="dc-search-empty">No results</div>';
      searchResults.style.display = "block";
      return;
    }
    var html = "";
    hits.slice(0, 8).forEach(function (h) {
      html += '<button type="button" onclick="__docsView(' + h.item.index + ')">'
        + '<strong>' + h.item.title + '</strong><span>' + h.cat.name + '</span></button>';
    });
    searchResults.innerHTML = html;
    searchResults.style.display = "block";
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      var open = root.classList.toggle("menu-open");
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", runSearch);
    document.addEventListener("click", function (e) {
      if (searchResults && !searchWrap.contains(e.target)) {
        searchResults.style.display = "none";
      }
    });
  }

  window.__docsView = view;
  renderNav();
  if (flat.length) view(0);
})();
`;

function buildPage(model) {
  const design = model.design;
  const template = design.template || "sidebar";
  const title = esc(model.meta.title || "Docs");
  const footer = esc(model.footer.text || "");
  const searchEnabled = model.search?.enabled;

  const menuToggle =
    template !== "minimal"
      ? `<button type="button" class="dc-menu-toggle" id="menuToggle" aria-label="Toggle navigation" aria-expanded="false"><span></span><span></span><span></span>${template === "topnav" ? "<em>Browse</em>" : ""}</button>`
      : "";

  const searchHtml = searchEnabled
    ? `<div class="dc-search-wrap" id="searchWrap"><div class="dc-search"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/></svg><input type="search" id="searchInput" placeholder="Search docs&hellip;" aria-label="Search documentation"/><div class="dc-search-results" id="searchResults"></div></div></div>`
    : "";

  const side =
    template === "sidebar"
      ? `<aside class="dc-side" id="sideNav"></aside>`
      : "";
  const browse =
    template === "topnav"
      ? `<div class="dc-browse" id="browsePanel"><div class="dc-browse-panel"></div></div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
${buildSeoMeta({
  title: model.meta.title || "Docs",
  description: model.meta.tagline,
  type: "website",
})}
${fontLink(design)}
<style>
${tokensCss(design)}
${DOCS_CSS}
</style>
</head>
<body>
<div class="dc dc--${esc(template)}" id="dc-root">
  <header class="dc-topbar">
    <div class="dc-topbar-inner">
      ${menuToggle}
      <a class="dc-brand" href="#" onclick="__docsView(0);return false">${title}</a>
      ${searchHtml}
    </div>
  </header>
  ${side}
  ${browse}
  <div class="dc-layout">
    <main class="dc-main">
      <div class="dc-article-wrap">
        <div class="dc-article" id="viewer"></div>
        <nav class="dc-toc" id="toc" aria-label="On this page"></nav>
      </div>
      <nav class="dc-pager" id="pager" aria-label="Article navigation"></nav>
    </main>
  </div>
  <footer class="dc-footer"><span>${footer}</span></footer>
</div>
${dataScript(model)}
<script>
${RUNTIME_JS}
</script>
</body>
</html>`;
}

export function generateDocsSite(model = defaultDocs) {
  const files = { "index.html": buildPage(model) };
  files["README.md"] = `# ${model.meta.title || "Docs"}

A documentation / knowledge base site generated with [Naytak Generator](https://example.com).

## Run it

Just open \`index.html\` in a browser, or serve the folder:

\`\`\`bash
npx serve .
\`\`\`

Everything — all articles, navigation, and search — is embedded in the single HTML file.
No database, API, or build step required.
`;
  return files;
}

/** Human-readable description of what will be generated. */
export function describeDocs(model) {
  let articles = 0;
  (model.categories || []).forEach(
    (c) => (articles += (c.articles || []).length),
  );
  return `${model.meta.title || "Untitled docs"} · ${model.design.template} template · ${model.design.theme} theme · ${model.design.font} — ${articles} article(s)`;
}

/* ------------------------------------------------------------------ */
/* Shared CSS — mirrors src/preview/docs.css (uses @media, not         */
/* @container, because the generated site IS the viewport)             */
/* ------------------------------------------------------------------ */
const DOCS_CSS = `
*{box-sizing:border-box}
body{margin:0;background:var(--dc-bg)}
img{max-width:100%}
.dc{background:var(--dc-bg);color:var(--dc-text);font-family:var(--dc-font);min-height:100vh;display:flex;flex-direction:column}
.dc button{font-family:inherit}
.dc a{color:inherit;text-decoration:none}

/* Top bar */
.dc-topbar{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--dc-bg) 88%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--dc-border)}
.dc-topbar-inner{display:flex;align-items:center;gap:16px;padding:12px max(20px,calc((100% - 1120px)/2))}
.dc-brand{font-weight:800;font-size:18px;letter-spacing:-0.02em;white-space:nowrap;color:var(--dc-text)}
.dc-menu-toggle{display:none;flex-direction:column;justify-content:center;align-items:center;gap:4px;width:38px;height:38px;flex:none;border:1px solid var(--dc-border);background:var(--dc-surface);border-radius:10px;cursor:pointer}
.dc-menu-toggle span{width:16px;height:2px;border-radius:2px;background:var(--dc-text)}
.dc--topnav .dc-menu-toggle{flex-direction:row;width:auto;padding:0 14px;gap:8px}
.dc--topnav .dc-menu-toggle span{width:12px}
.dc--topnav .dc-menu-toggle em{font-style:normal;font-weight:700;font-size:14px;color:var(--dc-text)}

/* Search */
.dc-search-wrap{flex:1;display:flex;justify-content:flex-end;position:relative}
.dc-search{position:relative;width:min(320px,100%)}
.dc-search>svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:16px;height:16px;color:var(--dc-muted);pointer-events:none}
.dc-search input{width:100%;padding:9px 14px 9px 36px;border-radius:10px;border:1px solid var(--dc-border);background:var(--dc-surface);color:var(--dc-text);font-family:inherit;font-size:14px;outline:none}
.dc-search input:focus{border-color:var(--dc-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dc-primary) 18%,transparent)}
.dc-search-results{position:absolute;top:calc(100% + 6px);right:0;width:min(360px,100%);background:var(--dc-bg);border:1px solid var(--dc-border);border-radius:12px;box-shadow:var(--dc-shadow);z-index:50;max-height:300px;overflow:auto;display:none}
.dc-search-results button{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;padding:10px 14px;background:none;border:none;border-bottom:1px solid var(--dc-border);cursor:pointer}
.dc-search-results button:last-child{border-bottom:none}
.dc-search-results button:hover{background:var(--dc-surface)}
.dc-search-results strong{font-size:13.5px;color:var(--dc-text)}
.dc-search-results span{font-size:11px;color:var(--dc-muted)}
.dc-search-empty{padding:12px 14px;color:var(--dc-muted);font-size:13px}

/* Sidebar layout */
.dc--sidebar{display:grid;grid-template-columns:260px minmax(0,1fr);grid-template-rows:auto 1fr auto;grid-template-areas:"topbar topbar" "side main" "footer footer"}
.dc--sidebar .dc-topbar{grid-area:topbar}
.dc--sidebar .dc-side{grid-area:side}
.dc--sidebar .dc-layout{grid-area:main}
.dc--sidebar .dc-footer{grid-area:footer}
.dc--topnav,.dc--minimal{display:flex;flex-direction:column}

/* Sidebar nav */
.dc-side{background:var(--dc-surface);border-right:1px solid var(--dc-border);padding:22px 16px;overflow-y:auto;max-height:calc(100vh - 62px);position:sticky;top:62px}
.dc-nav-cat{margin-bottom:20px}
.dc-nav-cat-head{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--dc-muted);margin-bottom:8px}
.dc-nav-cat-head svg{width:15px;height:15px;color:var(--dc-primary);flex:none}
.dc-nav-cat ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.dc-nav-link{display:block;width:100%;text-align:left;padding:7px 10px;border:none;background:none;font-size:13.5px;color:var(--dc-text);border-radius:8px;cursor:pointer}
.dc-nav-link:hover{background:var(--dc-surface-2)}
.dc-nav-link.active{background:color-mix(in srgb,var(--dc-primary) 14%,transparent);color:var(--dc-primary);font-weight:600}

/* Browse dropdown */
.dc-browse{display:none}
.dc--topnav.menu-open .dc-browse{display:block}
.dc-browse-panel{position:absolute;top:calc(100% + 6px);left:20px;right:20px;z-index:45;background:var(--dc-bg);border:1px solid var(--dc-border);border-radius:14px;box-shadow:var(--dc-shadow);padding:18px 22px;columns:240px;column-gap:28px;max-height:60vh;overflow:auto}
.dc-browse-panel .dc-nav-cat{break-inside:avoid}

/* Layout / article */
.dc-layout{min-width:0;width:100%}
.dc-main{max-width:1120px;margin:0 auto;padding:44px max(24px,calc((100% - 1120px)/2)) 64px;min-width:0}
.dc-article-wrap{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:48px}
.dc-article{min-width:0}
.dc-article-head h1{margin:0 0 10px;font-size:clamp(26px,3.4vw,40px);line-height:1.15;letter-spacing:-0.02em;font-weight:800}
.dc-article-meta{display:flex;gap:8px;color:var(--dc-muted);font-size:13px}

/* Body */
.dc-body{margin-top:26px;font-size:15.5px}
.dc-body h2{font-size:22px;margin:36px 0 10px;letter-spacing:-0.01em;font-weight:700}
.dc-body h3{font-size:18px;margin:28px 0 8px;font-weight:700}
.dc-body p{margin:0 0 16px;line-height:1.7}
.dc-body ul,.dc-body ol{margin:0 0 16px;padding-left:22px}
.dc-body li{margin:4px 0}
.dc-body a{color:var(--dc-primary);text-decoration:underline;text-underline-offset:2px}
.dc-body code{background:var(--dc-surface-2);border:1px solid var(--dc-border);border-radius:6px;padding:2px 6px;font-size:.85em;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dc-body pre{background:var(--dc-surface);border:1px solid var(--dc-border);border-radius:12px;padding:16px 18px;overflow-x:auto;margin:0 0 18px;line-height:1.6}
.dc-body pre code{background:none;border:none;padding:0;font-size:13px}
.dc-body blockquote{margin:0 0 16px;padding:12px 18px;border-left:3px solid var(--dc-primary);background:var(--dc-surface);border-radius:0 12px 12px 0;color:var(--dc-muted)}

/* TOC */
.dc-toc{position:sticky;top:84px;align-self:start;max-height:calc(100vh - 100px);overflow:auto;border-left:1px solid var(--dc-border);padding-left:18px}
.dc-toc p{margin:0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--dc-muted)}
.dc-toc ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.dc-toc-link{color:var(--dc-muted);font-size:13px;padding:2px 0}
.dc-toc-link:hover{color:var(--dc-text)}
.dc-toc-h3{padding-left:12px;font-size:12.5px}

/* Pager */
.dc-pager{display:flex;justify-content:space-between;gap:16px;margin-top:48px;padding-top:24px;border-top:1px solid var(--dc-border)}
.dc-pager button{background:var(--dc-surface);border:1px solid var(--dc-border);border-radius:12px;padding:12px 16px;text-align:left;cursor:pointer;flex:1;max-width:48%}
.dc-pager button:hover{border-color:var(--dc-primary)}
.dc-pager small{display:block;color:var(--dc-muted);font-size:12px;margin-bottom:4px}
.dc-pager strong{font-size:14px;color:var(--dc-text)}
.dc-pager-next{text-align:right}
.dc-pager>span{flex:1}

/* Footer */
.dc-footer{border-top:1px solid var(--dc-border);padding:22px 24px;text-align:center;color:var(--dc-muted);font-size:13px}

/* Responsive */
@media (max-width:780px){
  .dc-article-wrap{grid-template-columns:minmax(0,1fr)}
  .dc-toc{display:none}
}
@media (max-width:720px){
  .dc--sidebar{grid-template-columns:minmax(0,1fr);grid-template-areas:"topbar" "main" "footer"}
  .dc--sidebar .dc-menu-toggle{display:inline-flex}
  .dc--sidebar .dc-side{position:fixed;top:60px;bottom:0;left:0;width:264px;max-height:none;transform:translateX(-102%);transition:transform .2s ease;z-index:30}
  .dc--sidebar.menu-open .dc-side{transform:translateX(0);box-shadow:var(--dc-shadow)}
  .dc-main{padding-top:28px;padding-bottom:44px}
  .dc-topbar-inner{gap:10px}
  .dc-search{width:100%}
}

/* ── Polish (mirrors src/preview/docs.css) ── */
.dc{scroll-behavior:smooth}
.dc-topbar{box-shadow:0 10px 24px -30px rgba(16,24,40,.6)}
.dc-brand{display:inline-flex;align-items:center;gap:10px}
.dc-brand::before{content:"";width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg,var(--dc-primary),var(--dc-accent));box-shadow:0 4px 10px -4px color-mix(in srgb,var(--dc-primary) 70%,transparent)}
.dc-search input{transition:border-color .15s,box-shadow .15s,background .15s}
.dc-search input:hover{border-color:color-mix(in srgb,var(--dc-primary) 35%,var(--dc-border))}
.dc-search-results{border-radius:14px}
.dc-search-results button{transition:background .12s}
.dc-search-results button:hover{background:color-mix(in srgb,var(--dc-primary) 8%,var(--dc-surface))}
.dc-nav-cat-head{gap:10px}
.dc-nav-cat-head svg{width:24px;height:24px;padding:5px;border-radius:8px;background:color-mix(in srgb,var(--dc-primary) 14%,transparent)}
.dc-nav-link{transition:background .13s,color .13s}
.dc-nav-link:hover{background:color-mix(in srgb,var(--dc-primary) 10%,transparent);color:var(--dc-primary)}
.dc-nav-link.active{box-shadow:inset 2px 0 0 var(--dc-primary)}
.dc-article-head h1{position:relative}
.dc-article-head h1::after{content:"";display:block;width:56px;height:4px;border-radius:99px;margin-top:14px;background:linear-gradient(90deg,var(--dc-primary),var(--dc-accent))}
.dc-article-meta{margin-top:6px}
.dc-article-meta span{background:var(--dc-surface-2);border:1px solid var(--dc-border);padding:3px 10px;border-radius:999px;font-size:12px}
.dc-body a{transition:opacity .12s}
.dc-body a:hover{opacity:.8}
.dc-body pre{border-top:3px solid color-mix(in srgb,var(--dc-primary) 45%,transparent);box-shadow:0 12px 26px -28px color-mix(in srgb,var(--dc-text) 40%,transparent)}
.dc-body blockquote{color:var(--dc-text);border-left-width:4px;border-radius:0 14px 14px 0}
.dc-body blockquote p{margin:0}
.dc-toc-link{transition:color .12s}
.dc-toc-link:hover{color:var(--dc-primary)}
.dc-pager button{transition:transform .15s,border-color .15s,box-shadow .15s}
.dc-pager button:hover{transform:translateY(-2px);border-color:var(--dc-primary);box-shadow:0 14px 28px -24px color-mix(in srgb,var(--dc-primary) 60%,transparent)}
.dc-empty{border:1px dashed var(--dc-border);border-radius:14px;background:var(--dc-surface);padding:40px 20px}
.dc-browse-panel .dc-nav-cat-head{margin-bottom:10px}
`;
