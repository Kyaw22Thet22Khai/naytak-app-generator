# Naytak Generator

A web app that turns user requirements into ready-to-run apps. Users answer a structured wizard, watch a live preview, and download the generated source.

> **App theming** — a light/dark **theme switcher** lives in the header (persisted in `localStorage`). The app uses a warm, friendly **coral/rose** palette (`#f97316`), set on the UI library's `ThemeProvider` (`primaryColor` in `src/main.jsx`) and mirrored by the `--app-accent*` CSS tokens in `src/app.css`. Dark mode swaps those tokens via `html[data-naytak-theme="dark"]`, so the shell, wizards, editor, and library components all follow the toggle. The chrome uses soft, rounded surfaces for a friendlier feel.

## Portfolio generator

The first supported app type. It walks users through a 5-step wizard and produces a self-contained, dependency-free HTML portfolio site.

### Features

- **Multi-step wizard** — Profile → Content (socials & skills) → Work (projects, experience, education) → Theme (layout) → Color (colors, font, sections) → Export
- **Image uploads** — profile photo and project images are uploaded from your device, auto-resized/compressed client-side, and embedded as data URLs so the downloaded site stays self-contained
- **Live preview** — updates as you type; toggle desktop / tablet / mobile viewport
- **Selectable templates** — pick a layout in the Design step: Classic, Split (sidebar), Showcase (editorial hero), or Minimal (typography-first); both the preview and the downloaded site follow your choice
- **Design as data** — theme mode (light/dark), primary & accent colors, Google Fonts, per-section toggles, and per-section background themes (Default / Surface / Primary tint / Custom color)
- **Code generation** — a single self-contained `index.html` (+ `README.md`) that runs on any static host
- **Export** — download as ZIP, download `index.html`, or copy the HTML; the Export step shows an iframe of exactly what you download
- **Persistence** — auto-saved to `localStorage` (versioned schema), with one-click _Load sample_ / _Reset_

### Stack

- React 19 + Vite 8
- [`naytak-react-ui`](https://www.npmjs.com/package/naytak-react-ui) — component library for the generator UI (forms, steps, cards, theme)
- `jszip` — ZIP export

### Project structure

```
src/
  model/        # portfolio requirement model, defaults, sample data, design tokens
  data/         # static option lists (fonts, colors, templates, social platforms)
  persist/      # localStorage persistence hook (debounced, versioned)
  wizard/       # multi-step wizard shell + step components
  preview/      # live renderer: shared helpers + templates/ (classic, split)
  generator/    # code generation (template-aware) + ZIP download
```

### Architecture notes

- **Single source of truth** — the requirement model drives the wizard, the preview, and the generator, so they can't drift apart.
- **Pluggable app types** — a new app type (e.g. landing page) adds its own model + steps + generator behind the same shell.
- **Pluggable output targets** — `generate(model) -> { [path]: content }` is the contract; HTML is target #1, a React target can be added later.
- **Selectable templates** — `model.design.template` drives the layout. Each template is a self-contained component + CSS (preview) and a render + CSS builder (generator), registered in `preview/templates/`. Adding a template touches the model default, the `TEMPLATES` list, a preview component, and a generator builder.
- **Shared design tokens** — `getDesignTokens()` computes CSS variables used by both the live preview and the generated CSS, keeping them visually consistent.

### Development

```bash
npm install
npm run dev       # start dev server
npm run build     # production build
npm run lint      # eslint
```

## Website generator (Canva-style)

The third supported app type. Instead of a form wizard, it's a freeform **drag-and-drop canvas editor** modeled on [Canva's](https://www.canva.com/) website builder.

### Features

- **Freeform canvas** — every element is an absolutely-positioned box on a 1200px artboard; click to select, drag to move, and drag the corner handle to resize
- **Element palette** — add Heading, Text, Button, Image, Shape, Divider, Icon (24 built-in vector icons), List, and Video (YouTube embed or direct `.mp4`/`.webm`) elements
- **Page templates gallery** — 10 Canva-style starter pages (Hero landing, Features, Split intro, About us, Pricing, Contact, Gallery, Team, Call to action, FAQ), each with a **live mini-preview**. `+ Add page` adds the template as a brand-new page (undoable); `Use here` replaces the current page
- **Multi-select** — shift-click elements to build a selection; drag moves them all together, and Delete / Duplicate / Front / Back plus apply-to-all Color & Size act on every selected element
- **Undo / redo** — toolbar buttons or Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y); dragging and typing are coalesced into single steps
- **Properties panel** — edit the selected element's text, font, size, color, alignment, weight/style, corner radius, button link, or image upload (resized + embedded so the site stays self-contained)
- **Layering** — send elements to the back / bring to front, duplicate, delete (or press Delete)
- **Inline text editing** — double-click any text to edit it right on the canvas
- **Pages** — add, rename, delete, switch between, and **drag to reorder** pages (grab the ⋮⋮ grip in the Pages list); each page is its own artboard with a per-page background and height
- **Live preview** — toggle Edit/Preview with Desktop / Tablet / Mobile device frames; pages scale down to fit, just like Canva
- **Code generation** — one self-contained `index.html` (nav + all pages) + `README.md`; no database, no API, no build step
- **Persistence** — auto-saved to `localStorage` (versioned), with one-click _Load sample_ / _Reset_

### Project structure

```
src/
  model/website.js        # website model, defaults, sample, immutable helpers
  data/websiteDesign.js   # element palette, icons + 10 page templates
  editor/                 # the workbench: websiteEditor (shell), canvas, panels, renderer
  preview/websitePreview.jsx  # live site preview (scaled pages)
  generator/websiteGenerator.js # generate() -> { index.html, README.md }
```

### Architecture note

The editor, preview, and generator all read the same `model.website` structure, so what you see on the canvas is exactly what gets generated. The editor is routed in `src/app.jsx` as a full-width workbench (`screen === 'website'`) instead of the wizard + preview split used by Portfolio and Blog. Videos stay static too: YouTube links are turned into embeds and direct file URLs render a `<video>` tag — the exported site has no backend.

## Roadmap

- Additional app types (landing page, business site)
- More element types (icons, lists, video, forms), multi-selection, undo/redo
- React output target, one-click deploy
