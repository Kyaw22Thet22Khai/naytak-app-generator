/**
 * Website requirement model — the single source of truth for Phase 3.
 * A Canva-style freeform site: one canvas per page, each element is an
 * absolutely-positioned box (x, y, w, h) on a fixed-width artboard.
 * The editor writes it, the live preview renders it, and the generator
 * serializes it into a self-contained static site (no DB, no API).
 */

export const WEBSITE_MODEL_VERSION = 1;

export const WEBSITE_STORAGE_KEY =
  "naytak.website.model.v" + WEBSITE_MODEL_VERSION;

/** Fixed artboard width. Pages are this wide and scale down to fit the screen. */
export const CANVAS_W = 1200;

/** Default artboard height for new pages. */
export const DEFAULT_PAGE_H = 900;

let counter = 0;
export function uid(prefix = "el") {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

/** Build an element object by hand (used by defaults, samples, templates). */
export function el(type, x, y, w, h, props = {}) {
  return {
    id: uid(),
    type,
    x,
    y,
    w,
    h,
    props: { font: "Inter", align: "left", ...props },
  };
}

/** Create a new element with sensible defaults, centered on the canvas. */
export function createElement(type, pageW = CANVAS_W) {
  switch (type) {
    case "heading":
      return el(type, (pageW - 640) / 2, 120, 640, 96, {
        text: "Your headline goes here",
        fontSize: 56,
        weight: "800",
        color: "#0f172a",
      });
    case "text":
      return el(type, (pageW - 560) / 2, 260, 560, 90, {
        text: "Add a short description of what you offer.",
        fontSize: 20,
        color: "#475569",
      });
    case "button":
      return el(type, (pageW - 220) / 2, 400, 220, 58, {
        text: "Get started",
        fontSize: 18,
        weight: "700",
        color: "#ffffff",
        bg: "#2563eb",
        radius: 999,
        align: "center",
      });
    case "image":
      return el(type, (pageW - 420) / 2, 300, 420, 300, {
        src: "",
        radius: 16,
      });
    case "shape":
      return el(type, (pageW - 260) / 2, 200, 260, 200, {
        bg: "#2563eb",
        radius: 24,
      });
    case "divider":
      return el(type, (pageW - 480) / 2, 240, 480, 2, {
        bg: "#e2e8f0",
        thickness: 2,
      });
    case "icon":
      return el(type, (pageW - 72) / 2, 240, 72, 72, {
        icon: "sparkles",
        color: "#2563eb",
        bg: "#dbeafe",
        radius: 18,
      });
    case "list":
      return el(type, (pageW - 480) / 2, 300, 480, 220, {
        items: [
          "First point about what you offer",
          "A second benefit worth mentioning",
          "And a third reason to choose you",
        ],
        fontSize: 18,
        color: "#334155",
        gap: 14,
        markerColor: "#2563eb",
      });
    case "video":
      return el(type, (pageW - 560) / 2, 260, 560, 320, {
        src: "",
        radius: 16,
      });
    default:
      return el(type, 0, 0, 200, 60, {});
  }
}

export const defaultWebsite = {
  meta: {
    title: "My Website",
    description: "A site built with Naytak Generator",
  },
  design: {
    font: "Inter",
    pageBg: "#ffffff",
    primary: "#2563eb",
    navBg: "#ffffff",
    navText: "#0f172a",
  },
  pages: [
    {
      id: uid("pg"),
      name: "Home",
      height: DEFAULT_PAGE_H,
      bg: "#ffffff",
      elements: [],
    },
  ],
};

/** Inline SVG data URL so sample images need no external files. */
export function svgImageDataUrl(c1 = "#2563eb", c2 = "#7c3aed", label = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/>${
    label
      ? `<text x="50%" y="50%" fill="rgba(255,255,255,0.9)" font-family="sans-serif" font-size="44" font-weight="700" text-anchor="middle" dominant-baseline="middle">${label}</text>`
      : ""
  }</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** A rich sample site (two pages, dark hero + light about). */
export const sampleWebsite = {
  meta: {
    title: "Nimbus Studio",
    description: "Design studio — drag and drop your way to a beautiful site.",
  },
  design: {
    font: "Space Grotesk",
    pageBg: "#ffffff",
    primary: "#2563eb",
    navBg: "#0f172a",
    navText: "#ffffff",
  },
  pages: [
    {
      id: uid("pg"),
      name: "Home",
      height: 960,
      bg: "#0f172a",
      elements: [
        el("image", 700, 140, 420, 320, {
          src: svgImageDataUrl("#2563eb", "#7c3aed", "Drag · Drop · Publish"),
          radius: 24,
        }),
        el("heading", 90, 170, 560, 130, {
          text: "Ideas worth shipping.",
          fontSize: 62,
          weight: "800",
          color: "#ffffff",
          font: "Space Grotesk",
        }),
        el("text", 90, 330, 540, 90, {
          text: "A freeform website builder — drag, drop, and publish without touching a line of code.",
          fontSize: 20,
          color: "#cbd5e1",
        }),
        el("button", 90, 450, 210, 58, {
          text: "Start building",
          fontSize: 18,
          weight: "700",
          color: "#ffffff",
          bg: "#2563eb",
          radius: 999,
          align: "center",
        }),
        el("button", 320, 450, 210, 58, {
          text: "View template",
          fontSize: 18,
          weight: "600",
          color: "#ffffff",
          bg: "transparent",
          border: 2,
          borderColor: "#334155",
          radius: 999,
          align: "center",
        }),
        el("divider", 90, 560, 1020, 2, { bg: "#1e293b", thickness: 2 }),
        el("shape", 90, 620, 320, 160, {
          bg: "#0b1220",
          radius: 20,
          border: 1,
          borderColor: "#1e293b",
        }),
        el("heading", 120, 655, 260, 44, {
          text: "Drag & drop",
          fontSize: 22,
          weight: "700",
          color: "#ffffff",
          align: "left",
        }),
        el("text", 120, 706, 260, 60, {
          text: "Move any element anywhere on the canvas.",
          fontSize: 14,
          color: "#94a3b8",
        }),
        el("shape", 430, 620, 320, 160, {
          bg: "#0b1220",
          radius: 20,
          border: 1,
          borderColor: "#1e293b",
        }),
        el("heading", 460, 655, 260, 44, {
          text: "Style freely",
          fontSize: 22,
          weight: "700",
          color: "#ffffff",
          align: "left",
        }),
        el("text", 460, 706, 260, 60, {
          text: "Fonts, colors, sizes — all one click away.",
          fontSize: 14,
          color: "#94a3b8",
        }),
        el("shape", 770, 620, 320, 160, {
          bg: "#0b1220",
          radius: 20,
          border: 1,
          borderColor: "#1e293b",
        }),
        el("heading", 800, 655, 260, 44, {
          text: "Export static",
          fontSize: 22,
          weight: "700",
          color: "#ffffff",
          align: "left",
        }),
        el("text", 800, 706, 260, 60, {
          text: "A self-contained HTML site. No database, no API.",
          fontSize: 14,
          color: "#94a3b8",
        }),
        el("divider", 90, 790, 1020, 2, { bg: "#1e293b", thickness: 2 }),
        el("list", 90, 820, 520, 130, {
          items: [
            "No database to configure",
            "No API to wire up",
            "Plain files you host anywhere",
          ],
          fontSize: 18,
          color: "#cbd5e1",
          gap: 14,
          markerColor: "#2563eb",
        }),
        el("icon", 700, 830, 64, 64, {
          icon: "bolt",
          color: "#7c3aed",
          bg: "#2e1065",
          radius: 16,
        }),
        el("icon", 780, 830, 64, 64, {
          icon: "sparkles",
          color: "#22d3ee",
          bg: "#164e63",
          radius: 16,
        }),
        el("icon", 860, 830, 64, 64, {
          icon: "heart",
          color: "#f472b6",
          bg: "#500724",
          radius: 16,
        }),
      ],
    },
    {
      id: uid("pg"),
      name: "About",
      height: 900,
      bg: "#ffffff",
      elements: [
        el("heading", 90, 140, 700, 90, {
          text: "Built for anyone",
          fontSize: 48,
          weight: "800",
          color: "#0f172a",
          font: "Space Grotesk",
        }),
        el("text", 90, 260, 640, 120, {
          text: "Nimbus Studio is a visual site builder for makers, teams, and everyone in between. Compose your page on a canvas, then export a fast, dependency-free site that runs anywhere.",
          fontSize: 20,
          color: "#475569",
        }),
        el("image", 770, 140, 340, 300, {
          src: svgImageDataUrl("#0f172a", "#2563eb", "Nimbus"),
          radius: 24,
        }),
        el("button", 90, 430, 200, 58, {
          text: "Get in touch",
          fontSize: 18,
          weight: "700",
          color: "#ffffff",
          bg: "#0f172a",
          radius: 999,
          align: "center",
        }),
        el("divider", 90, 540, 1020, 2, { bg: "#e2e8f0", thickness: 2 }),
        el("shape", 90, 600, 300, 180, {
          bg: "#f8fafc",
          radius: 20,
          border: 1,
          borderColor: "#e2e8f0",
        }),
        el("heading", 120, 640, 240, 40, {
          text: "Simple",
          fontSize: 22,
          weight: "700",
          color: "#0f172a",
        }),
        el("text", 120, 692, 240, 70, {
          text: "A canvas, not a config file. What you see is the site.",
          fontSize: 14,
          color: "#64748b",
        }),
        el("shape", 450, 600, 300, 180, {
          bg: "#f8fafc",
          radius: 20,
          border: 1,
          borderColor: "#e2e8f0",
        }),
        el("heading", 480, 640, 240, 40, {
          text: "Fast",
          fontSize: 22,
          weight: "700",
          color: "#0f172a",
        }),
        el("text", 480, 692, 240, 70, {
          text: "Plain static HTML — no build step, loads instantly.",
          fontSize: 14,
          color: "#64748b",
        }),
        el("shape", 810, 600, 300, 180, {
          bg: "#f8fafc",
          radius: 20,
          border: 1,
          borderColor: "#e2e8f0",
        }),
        el("heading", 840, 640, 240, 40, {
          text: "Static",
          fontSize: 22,
          weight: "700",
          color: "#0f172a",
        }),
        el("text", 840, 692, 240, 70, {
          text: "No database, no API — just files you can host anywhere.",
          fontSize: 14,
          color: "#64748b",
        }),
      ],
    },
  ],
};

/** URL-friendly slug for the generated site / ZIP file name. */
export function websiteSlug(model) {
  return (model.meta?.title || "website")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/* ── Pure helpers (immutable) used by the editor ─────────────────── */

export function pageById(model, pageId) {
  return (model.pages || []).find((p) => p.id === pageId) || model.pages[0];
}

export function updateElement(model, pageId, elementId, patch) {
  return {
    ...model,
    pages: model.pages.map((p) =>
      p.id !== pageId
        ? p
        : {
            ...p,
            elements: p.elements.map((e) =>
              e.id === elementId ? { ...e, ...patch } : e,
            ),
          },
    ),
  };
}

export function updateElementProps(model, pageId, elementId, propsPatch) {
  return {
    ...model,
    pages: model.pages.map((p) =>
      p.id !== pageId
        ? p
        : {
            ...p,
            elements: p.elements.map((e) =>
              e.id === elementId
                ? { ...e, props: { ...e.props, ...propsPatch } }
                : e,
            ),
          },
    ),
  };
}

export function addElement(model, pageId, element) {
  return {
    ...model,
    pages: model.pages.map((p) =>
      p.id === pageId ? { ...p, elements: [...p.elements, element] } : p,
    ),
  };
}

export function removeElement(model, pageId, elementId) {
  return {
    ...model,
    pages: model.pages.map((p) =>
      p.id !== pageId
        ? p
        : { ...p, elements: p.elements.filter((e) => e.id !== elementId) },
    ),
  };
}

export function duplicateElement(model, pageId, elementId) {
  const page = pageById(model, pageId);
  const src = (page.elements || []).find((e) => e.id === elementId);
  if (!src) return model;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = uid();
  copy.x = Math.min(CANVAS_W - copy.w, copy.x + 24);
  copy.y = copy.y + 24;
  const list = page.elements.slice();
  const idx = list.findIndex((e) => e.id === elementId);
  list.splice(idx + 1, 0, copy);
  return {
    ...model,
    pages: model.pages.map((p) =>
      p.id === pageId ? { ...p, elements: list } : p,
    ),
  };
}

/** Duplicate several elements; returns the new element ids too. */
export function duplicateElements(model, pageId, ids) {
  const page = pageById(model, pageId);
  const list = page.elements.slice();
  const idsSet = new Set(ids);
  const newIds = [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const e = list[i];
    if (!idsSet.has(e.id)) continue;
    const copy = JSON.parse(JSON.stringify(e));
    copy.id = uid();
    copy.x = Math.min(CANVAS_W - copy.w, copy.x + 24);
    copy.y = copy.y + 24;
    list.splice(i + 1, 0, copy);
    newIds.push(copy.id);
  }
  newIds.reverse();
  return {
    model: {
      ...model,
      pages: model.pages.map((p) =>
        p.id === pageId ? { ...p, elements: list } : p,
      ),
    },
    newIds,
  };
}

/** Move several elements to the front (end) or back (start) as a block. */
export function reorderElements(model, pageId, ids, toFront) {
  const page = pageById(model, pageId);
  const idsSet = new Set(ids);
  const selected = page.elements.filter((e) => idsSet.has(e.id));
  const rest = page.elements.filter((e) => !idsSet.has(e.id));
  const elements = toFront ? [...rest, ...selected] : [...selected, ...rest];
  return {
    ...model,
    pages: model.pages.map((p) => (p.id === pageId ? { ...p, elements } : p)),
  };
}

/** Move an element to the front (end) or back (start) of its page. */
export function reorderElement(model, pageId, elementId, toFront) {
  return {
    ...model,
    pages: model.pages.map((p) => {
      if (p.id !== pageId) return p;
      const list = p.elements.slice();
      const idx = list.findIndex((e) => e.id === elementId);
      if (idx < 0) return p;
      const [moved] = list.splice(idx, 1);
      if (toFront) list.push(moved);
      else list.unshift(moved);
      return { ...p, elements: list };
    }),
  };
}

export function updatePage(model, pageId, patch) {
  return {
    ...model,
    pages: model.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
  };
}

export function addPage(
  model,
  name = `Page ${(model.pages?.length || 0) + 1}`,
) {
  const page = {
    id: uid("pg"),
    name,
    height: DEFAULT_PAGE_H,
    bg: model.design?.pageBg || "#ffffff",
    elements: [],
  };
  return { ...model, pages: [...(model.pages || []), page] };
}

export function removePage(model, pageId) {
  if ((model.pages?.length || 0) <= 1) return model;
  return { ...model, pages: model.pages.filter((p) => p.id !== pageId) };
}

/** Move a page to a new index (0-based position in the pages array). */
export function reorderPage(model, pageId, toIndex) {
  const pages = model.pages.slice();
  const from = pages.findIndex((p) => p.id === pageId);
  if (from < 0) return model;
  const [page] = pages.splice(from, 1);
  let target = toIndex;
  if (toIndex > from) target -= 1; // adjust for the removed item
  target = Math.max(0, Math.min(pages.length, target));
  pages.splice(target, 0, page);
  return { ...model, pages };
}
