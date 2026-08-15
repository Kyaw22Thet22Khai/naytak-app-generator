# Naytak App Generator

A web app that turns user requirements into ready-to-run apps. Users answer a structured wizard, watch a live preview, and download the generated source.

## Phase 1 — Portfolio generator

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

## Roadmap

- Phase 2: additional app types (landing page, business site)
- React output target, image uploads, one-click deploy
