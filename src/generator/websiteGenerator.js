/**
 * Turn a website requirement model into ready-to-run files.
 * Output: a single self-contained index.html (zero dependencies, no DB,
 * no API) + README.md. Mirrors the live preview (websitePreview.jsx).
 */

import { CANVAS_W, defaultWebsite } from "../model/website.js";
import { buildSeoMeta } from "./seoMeta.js";
import { FONTS } from "../data/design.js";
import { ICONS } from "../data/websiteDesign.js";
import { videoEmbedUrl } from "../editor/elementData.js";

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

/** Inline style for an element's position/size box. */
function boxStyle(el) {
  const p = el.props || {};
  return `left:${Math.round(el.x)}px;top:${Math.round(el.y)}px;width:${Math.round(
    el.w,
  )}px;height:${Math.round(el.h)}px;font-family:'${esc(
    p.font || "Inter",
  )}',sans-serif;`;
}

/** Inner HTML of a single element (matches renderElement.jsx). */
function elementHtml(el) {
  const p = el.props || {};
  switch (el.type) {
    case "heading":
      return `<h2 class="we-heading" style="font-size:${p.fontSize || 56}px;font-weight:${
        p.weight || 800
      };font-style:${p.italic ? "italic" : "normal"};color:${esc(
        p.color || "#0f172a",
      )};text-align:${p.align || "left"};">${esc(p.text || "Heading")}</h2>`;
    case "text":
      return `<p class="we-text" style="font-size:${p.fontSize || 20}px;font-weight:${
        p.weight || 400
      };font-style:${p.italic ? "italic" : "normal"};color:${esc(
        p.color || "#475569",
      )};text-align:${p.align || "left"};">${esc(p.text || "Text")}</p>`;
    case "button": {
      const href = p.href
        ? ` href="${attrHref(p.href)}" target="_blank" rel="noopener"`
        : "";
      const Tag = p.href ? "a" : "span";
      return `<${Tag} class="we-button"${href} style="background:${esc(
        p.bg || "#2563eb",
      )};color:${esc(p.color || "#ffffff")};border-radius:${
        p.radius ?? 999
      }px;border:${p.border || 0}px solid ${esc(
        p.borderColor || "transparent",
      )};font-size:${p.fontSize || 18}px;font-weight:${
        p.weight || 700
      };font-style:${p.italic ? "italic" : "normal"};text-align:center;">${esc(
        p.text || "Button",
      )}</${Tag}>`;
    }
    case "image":
      if (p.src) {
        return `<img class="we-image" src="${attrHref(p.src)}" alt="${esc(
          p.alt || "",
        )}" style="border-radius:${p.radius || 0}px;" />`;
      }
      return `<div class="we-image we-image-empty" style="border-radius:${
        p.radius || 0
      }px;"><span>Image</span></div>`;
    case "shape":
      return `<div class="we-shape" style="background:${esc(
        p.bg || "#2563eb",
      )};border-radius:${p.radius || 0}px;border:${p.border || 0}px solid ${esc(
        p.borderColor || "transparent",
      )};"></div>`;
    case "divider":
      return `<div class="we-divider" style="background:${esc(
        p.bg || "#e2e8f0",
      )};height:${p.thickness || 2}px;border-radius:${
        (p.thickness || 2) / 2
      }px;"></div>`;
    case "icon": {
      const icon = ICONS.find((i) => i.id === p.icon) || ICONS[0];
      return `<div class="we-icon" style="background:${esc(
        p.bg || "transparent",
      )};border-radius:${p.radius || 0}px;border:${p.border || 0}px solid ${esc(
        p.borderColor || "transparent",
      )};"><svg viewBox="0 0 24 24" fill="${esc(
        p.color || "#2563eb",
      )}" aria-hidden="true">${icon.paths
        .map((d) => `<path d="${esc(d)}"/>`)
        .join("")}</svg></div>`;
    }
    case "list": {
      const items = (
        p.items && p.items.length ? p.items : ["Item one", "Item two"]
      ).filter(Boolean);
      return `<ul class="we-list" style="font-size:${p.fontSize || 18}px;color:${esc(
        p.color || "#334155",
      )};gap:${p.gap || 14}px;">${items
        .map(
          (item) =>
            `<li><span class="we-list-marker" style="background:${esc(
              p.markerColor || "#2563eb",
            )};"></span><span>${esc(item)}</span></li>`,
        )
        .join("")}</ul>`;
    }
    case "video": {
      const embed = videoEmbedUrl(p.src);
      if (embed) {
        return `<iframe class="we-video" src="${attrHref(
          embed,
        )}" title="${esc(p.alt || "Video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="border-radius:${
          p.radius || 0
        }px;"></iframe>`;
      }
      if (p.src) {
        return `<video class="we-video" src="${attrHref(
          p.src,
        )}" controls style="border-radius:${p.radius || 0}px;"></video>`;
      }
      return `<div class="we-image we-image-empty" style="border-radius:${
        p.radius || 0
      }px;"><span>Video</span></div>`;
    }
    default:
      return "";
  }
}

function pageHtml(model, page) {
  const h = page.height || 900;
  const els = (page.elements || [])
    .map(
      (el) =>
        `<div class="ws-element" style="${boxStyle(el)}">${elementHtml(
          el,
        )}</div>`,
    )
    .join("\n");
  return `<section class="ws-page-wrap" id="page-${esc(page.id)}"><div class="ws-page" data-w="${CANVAS_W}" data-h="${h}" style="width:${CANVAS_W}px;height:${h}px;background:${esc(
    page.bg || "#ffffff",
  )};">\n${els}\n</div></section>`;
}

function buildSiteCss(model) {
  const font = model.design?.font || "Inter";
  const navBg = model.design?.navBg || "#ffffff";
  const navText = model.design?.navText || "#0f172a";
  return `:root{--ws-font:'${esc(font)}',sans-serif;--ws-nav-bg:${esc(
    navBg,
  )};--ws-nav-text:${esc(navText)}}
*{box-sizing:border-box}
body{margin:0;font-family:var(--ws-font,"Inter",sans-serif);background:#fff;color:#0f172a}
.we-heading,.we-text{margin:0;overflow:hidden;width:100%;height:100%}
.we-heading{line-height:1.08}
.we-text{line-height:1.5}
.we-button{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;height:100%;padding:0 16px;text-decoration:none;cursor:pointer;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
a.we-button{text-decoration:none}
.we-image{display:block;width:100%;height:100%;object-fit:cover}
.we-image-empty{display:flex;align-items:center;justify-content:center;background:#eef2f7;border:1.5px dashed #cbd5e1;color:#94a3b8;font-size:14px;font-weight:600}
.we-shape{width:100%;height:100%}
.we-divider{width:100%}
.we-icon{display:flex;align-items:center;justify-content:center;width:100%;height:100%}
.we-icon svg{width:60%;height:60%;max-width:64px;max-height:64px}
.we-list{margin:0;padding:4px 0;list-style:none;height:100%;overflow:hidden;display:flex;flex-direction:column}
.we-list li{display:flex;align-items:flex-start;gap:10px;line-height:1.5}
.we-list-marker{flex:0 0 8px;width:8px;height:8px;border-radius:50%;margin-top:.55em}
.we-video{display:block;width:100%;height:100%;border:0;background:#0b1220;object-fit:cover}
.ws-nav{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;height:60px;padding:0 28px;background:var(--ws-nav-bg,#fff)}
.ws-brand{font-size:18px;font-weight:800;text-decoration:none;color:var(--ws-nav-text,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ws-nav-links{display:flex;gap:22px;white-space:nowrap}
.ws-nav-links a{font-size:14px;font-weight:600;text-decoration:none;color:var(--ws-nav-text,#0f172a);opacity:.85}
.ws-nav-links a:hover{opacity:1;text-decoration:underline}
.ws-page-wrap{position:relative;width:100%;overflow:hidden}
.ws-page{position:relative;transform-origin:top left;overflow:hidden}
.ws-element{position:absolute;box-sizing:border-box;overflow:hidden}`;
}

function fitScript() {
  return `<script>
(function(){
  function fit(){
    document.querySelectorAll('.ws-page-wrap').forEach(function(w){
      var p = w.firstElementChild;
      if(!p) return;
      var W = Number(p.getAttribute('data-w') || ${CANVAS_W});
      var H = Number(p.getAttribute('data-h') || 900);
      var s = Math.min(1, w.clientWidth / W);
      p.style.transform = 'scale(' + s + ')';
      w.style.height = Math.round(H * s) + 'px';
    });
  }
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  fit();
})();
</script>`;
}

function siteShell(model, css, body) {
  const font = FONTS.find((f) => f.name === model.design?.font);
  const title = model.meta?.title || "Website";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
${buildSeoMeta({
  title: model.meta?.title || "Website",
  description: model.meta?.description,
  type: "website",
})}
${
  font
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${font.url}" rel="stylesheet" />`
    : ""
}<style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

function buildReadme(model) {
  const pages = model.pages?.length || 0;
  const elements = (model.pages || []).reduce(
    (n, p) => n + (p.elements?.length || 0),
    0,
  );
  return `# ${model.meta?.title || "Website"}

A website generated with [Naytak Generator](https://example.com).

## What's inside
- \`index.html\` — the whole site (${pages} page${
    pages === 1 ? "" : "s"
  }, ${elements} element${elements === 1 ? "" : "s"})
- Fully static, dependency-free HTML — no database, no API, no build step.

## Run it
Just open \`index.html\` in a browser, or serve the folder:

\`\`\`bash
npx serve .
\`\`\`
`;
}

/** Generate a website: index.html + README.md. */
export function generateWebsiteSite(model = defaultWebsite) {
  const css = buildSiteCss(model);
  const nav = `<nav class="ws-nav"><a class="ws-brand" href="#top">${esc(
    model.meta?.title || "Website",
  )}</a><div class="ws-nav-links">${(model.pages || [])
    .map((p) => `<a href="#page-${esc(p.id)}">${esc(p.name)}</a>`)
    .join("")}</div></nav>`;
  const pages = (model.pages || []).map((p) => pageHtml(model, p)).join("\n");
  const body = `${nav}\n${pages}\n${fitScript()}`;
  const html = siteShell(model, css, body);
  return {
    "index.html": html,
    "README.md": buildReadme(model),
  };
}

/** Human-readable description of what will be generated. */
export function describeWebsite(model) {
  const pages = model.pages?.length || 0;
  const elements = (model.pages || []).reduce(
    (n, p) => n + (p.elements?.length || 0),
    0,
  );
  return `Your site has ${pages} page${pages === 1 ? "" : "s"} with ${elements} element${
    elements === 1 ? "" : "s"
  }`;
}
