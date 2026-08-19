/**
 * Docs / Knowledge base requirement model — Phase 5.
 * A multi-article documentation site generated as ONE self-contained static
 * index.html (no DB, no API, no build). Mirrors the blog/landing pattern:
 * the wizard writes it, the live preview renders it, and the generator
 * serializes it into a downloadable site with client-side navigation + search.
 */

export const DOCS_MODEL_VERSION = 1;

export const DOCS_STORAGE_KEY = "naytak.docs.model.v" + DOCS_MODEL_VERSION;

export const defaultDocs = {
  meta: {
    title: "",
    tagline: "",
  },
  categories: [
    {
      id: "getting-started",
      name: "Getting started",
      icon: "rocket",
      articles: [{ title: "", excerpt: "", content: "", updated: "" }],
    },
    {
      id: "guides",
      name: "Guides",
      icon: "book",
      articles: [{ title: "", excerpt: "", content: "", updated: "" }],
    },
    {
      id: "reference",
      name: "Reference",
      icon: "code",
      articles: [{ title: "", excerpt: "", content: "", updated: "" }],
    },
  ],
  search: { enabled: true },
  toc: { enabled: true },
  prevNext: { enabled: true },
  footer: { text: "" },
  design: {
    theme: "light", // 'light' | 'dark'
    template: "sidebar", // 'sidebar' | 'topnav' | 'minimal'
    primary: "#f97316",
    accent: "#f43f5e",
    font: "Inter",
  },
};

/** A ready-to-read sample knowledge base (a design tool called "Nimbus"). */
export const sampleDocs = {
  meta: {
    title: "Nimbus Docs",
    tagline: "Everything you need to build with Nimbus.",
  },
  categories: [
    {
      id: "getting-started",
      name: "Getting started",
      icon: "rocket",
      articles: [
        {
          title: "Welcome to Nimbus",
          excerpt:
            "What Nimbus is, what you can build, and how to take your first steps.",
          content: `Welcome to **Nimbus** — the design tool that lets you sketch, prototype, and ship without fighting the software.

## What is Nimbus?

Nimbus is a browser-based design workspace. You can:

- Draw shapes and text on an infinite canvas
- Drag and drop elements onto pages
- Preview responsive layouts at any size
- Export a fully static site in one click

## First steps

1. Create a free account
2. Open the **editor** from your dashboard
3. Pick a starter template
4. Start dragging!

\`\`\`bash
npm install -g nimbus-cli
nimbus --version
\`\`\`

> Tip: press \`Shift + ?\` inside the editor to see every shortcut at once.`,
          updated: "2026-08-01",
        },
        {
          title: "Creating your first page",
          excerpt: "Build a simple landing section in under five minutes.",
          content: `Let's create your first page from scratch.

## Open a blank canvas

From the dashboard, choose **New page**. You'll get a 1200×800 artboard.

## Add a heading

Click the **Text** tool, then click anywhere on the canvas. Type your headline and hit Enter.

## Style it

With the text selected, use the panel on the right to:

- Change the **font size**
- Pick a **color**
- Align it left, center, or right

## Save & export

Hit \`Ctrl/Cmd + S\` to save. When you're happy, open **Export** and download your site as a static ZIP — no server needed.`,
          updated: "2026-08-03",
        },
      ],
    },
    {
      id: "guides",
      name: "Guides",
      icon: "compass",
      articles: [
        {
          title: "Using the page template gallery",
          excerpt:
            "Start fast with hero, pricing, FAQ and more pre-built pages.",
          content: `The template gallery gives you a jump-start on any layout.

## Opening the gallery

Click **Templates** in the left panel. You'll see pages like:

- Hero
- Features
- Pricing
- FAQ
- Contact

## Applying a template

Select a template and click **Add page** to insert it as a new page, or **Replace** to overwrite the current page. Every element stays editable.

## Customising

After applying, tweak the text, swap icons, and change colors in the **Properties** panel. Nothing is locked.

## Making your own

Save any page as a template with **Save as template** — it appears in your personal gallery for reuse.`,
          updated: "2026-08-10",
        },
        {
          title: "Icons, lists and video",
          excerpt:
            "Add rich content elements and style them to match your brand.",
          content: `Beyond text and shapes, Nimbus ships with three powerful element types.

## Icons

Choose from 24 hand-drawn icons. Pick a color and an optional background, and adjust the corner radius to make them pill or square.

## Lists

Add a list, then edit items one per line in the properties panel. Control:

- Font size
- Line height
- Marker color

## Video

Paste a YouTube link to embed a player, or point at a direct \`.mp4\` / \`.webm\` file. Nimbus generates the right markup for you.

> All elements stay fully responsive when you preview on tablet or phone.`,
          updated: "2026-08-12",
        },
      ],
    },
    {
      id: "reference",
      name: "Reference",
      icon: "code",
      articles: [
        {
          title: "Keyboard shortcuts",
          excerpt: "The complete shortcut reference for the Nimbus editor.",
          content: `Speed up your workflow with these shortcuts.

## Navigation

- \`Space + drag\` — pan the canvas
- \`Ctrl/Cmd + 0\` — fit to screen
- \`Ctrl/Cmd + + / -\` — zoom in / out

## Editing

- \`Ctrl/Cmd + Z\` — undo
- \`Ctrl/Cmd + Shift + Z\` — redo
- \`Ctrl/Cmd + D\` — duplicate selection
- \`Delete\` — remove selection

## Selection

- \`Shift + click\` — add to selection
- \`Ctrl/Cmd + A\` — select all
- \`Ctrl/Cmd + G\` — group

> Customize any shortcut in **Settings → Keyboard**.`,
          updated: "2026-08-14",
        },
        {
          title: "Export formats",
          excerpt:
            "What you get when you export — and how to host it anywhere.",
          content: `Nimbus exports a **fully static site** — no database, no API, no build step.

## What's included

- \`index.html\` — your site, self-contained
- \`README.md\` — quick start notes
- Images embedded as data URLs (no external files)

## Hosting it

Because it's plain HTML, you can deploy it anywhere:

\`\`\`bash
# GitHub Pages, Netlify, Vercel, S3…
npx serve .
\`\`\`

## Privacy

Everything stays in your browser and your export. Nimbus never phones home with your content.`,
          updated: "2026-08-15",
        },
      ],
    },
  ],
  search: { enabled: true },
  toc: { enabled: true },
  prevNext: { enabled: true },
  footer: { text: "© 2026 Nimbus Docs. Built with Naytak Generator." },
  design: {
    theme: "light",
    template: "sidebar",
    primary: "#f97316",
    accent: "#f43f5e",
    font: "Inter",
  },
};

/** URL-friendly slug for the generated site / ZIP file name. */
export function docsSlug(model) {
  return (model.meta?.title || "docs")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Derive design tokens (shared by the live preview AND generated site). */
export function getDocsDesignTokens(design) {
  const dark = design?.theme === "dark";
  return {
    "--dc-primary": design?.primary || "#f97316",
    "--dc-accent": design?.accent || "#f43f5e",
    "--dc-bg": dark ? "#0b1220" : "#ffffff",
    "--dc-surface": dark ? "#111a2c" : "#f6f8fc",
    "--dc-surface-2": dark ? "#16213a" : "#eef2f9",
    "--dc-text": dark ? "#e6ecf5" : "#0f172a",
    "--dc-muted": dark ? "#94a3b8" : "#64748b",
    "--dc-border": dark ? "#263450" : "#e2e8f0",
    "--dc-font": `'${design?.font || "Inter"}', sans-serif`,
    colorScheme: dark ? "dark" : "light",
  };
}

/** Flatten categories+articles into a linear list for nav, search, prev/next. */
export function flattenDocs(model) {
  const out = [];
  (model.categories || []).forEach((cat) => {
    (cat.articles || []).forEach((article) => {
      out.push({ cat, article });
    });
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Tiny markdown → HTML (used by BOTH the preview and the generator)   */
/* Supports: headings, fenced code, bullets, numbered lists,           */
/* paragraphs, [links](url), `code`, **bold**, *italic*, blockquotes.  */
/* ------------------------------------------------------------------ */

/** Minimal HTML-escape for user-provided strings. */
export function esc(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineToHtml(text) {
  let s = esc(text);
  s = s.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>',
  );
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s;
}

/** Convert article markdown content into semantic HTML. */
export function markdownToHtml(md = "") {
  const lines = String(md).split(/\r?\n/);
  const out = [];
  let listType = null;
  let i = 0;

  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^\s*```/.test(line)) {
      closeList();
      const lang = line.replace(/^\s*```/, "").trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      out.push(
        `<pre${lang ? ` class="lang-${esc(lang)}"` : ""}><code>${esc(buf.join("\n"))}</code></pre>`,
      );
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      closeList();
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(
        `<blockquote>${buf.map((b) => inlineToHtml(b)).join("<br>")}</blockquote>`,
      );
      continue;
    }

    // Heading — article title is h1, so # becomes h2 in content
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeList();
      const level = h[1].length + 1;
      out.push(`<h${level}>${inlineToHtml(h[2])}</h${level}>`);
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      if (listType !== "ul") {
        closeList();
        out.push("<ul>");
        listType = "ul";
      }
      out.push(`<li>${inlineToHtml(line.replace(/^\s*[-*]\s+/, ""))}</li>`);
      i++;
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      if (listType !== "ol") {
        closeList();
        out.push("<ol>");
        listType = "ol";
      }
      out.push(`<li>${inlineToHtml(line.replace(/^\s*\d+\.\s+/, ""))}</li>`);
      i++;
      continue;
    }

    // Blank line
    if (!line.trim()) {
      closeList();
      i++;
      continue;
    }

    // Paragraph (gather consecutive lines)
    closeList();
    const buf = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^\s*```/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^#{1,4}\s+/.test(lines[i])
    ) {
      buf.push(lines[i]);
      i++;
    }
    out.push(`<p>${inlineToHtml(buf.join("<br>"))}</p>`);
  }
  closeList();
  return out.join("\n");
}

/** Build a sidebar/dropdown nav item for a category (icon path lookup). */
export function categoryIcon(id) {
  return id || "book";
}
