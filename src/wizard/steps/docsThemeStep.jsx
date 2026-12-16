import { useState } from "react";
import {
  Grid,
  GridItem,
  Input,
  SegmentedControl,
  Select,
} from "naytak-react-ui";
import {
  ACCENT_PRESETS,
  COLOR_PRESETS,
  FONTS,
  THEME_MODES,
} from "../../data/design.js";
import { DOCS_TEMPLATES, DOCS_THEMES } from "../../data/docsDesign.js";

const HEX_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

/** Apply a quick theme: sets the layout, mode, palette, and font at once. */
function applyTheme(update, theme) {
  update("design.template", theme.template);
  update("design.theme", theme.mode);
  update("design.primary", theme.primary);
  update("design.accent", theme.accent);
  update("design.font", theme.font);
}

function normalizeHex(value) {
  const s = String(value || "").trim();
  const n = s.startsWith("#") ? s : `#${s}`;
  return HEX_RE.test(n) ? n.toLowerCase() : null;
}

function Swatches({ colors, value, onPick }) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button
          key={c.value}
          type="button"
          className={`swatch${value === c.value ? " selected" : ""}`}
          style={{ background: c.value }}
          onClick={() => onPick(c.value)}
          aria-label={`${c.name} ${c.value}`}
          title={c.name}
        />
      ))}
    </div>
  );
}

/** Preset swatches + custom hex input + native picker, with live preview. */
function ColorControl({ label, presets, value, onPick }) {
  const [draft, setDraft] = useState("");
  const validDraft = normalizeHex(draft);
  return (
    <div className="color-control">
      <span className="wz-label">{label}</span>
      <Swatches
        colors={presets}
        value={value}
        onPick={(c) => {
          setDraft("");
          onPick(c);
        }}
      />
      <div className="color-custom">
        <span
          className="color-chip"
          style={{ background: value }}
          aria-hidden="true"
        />
        <Input
          size="sm"
          value={draft}
          placeholder={value}
          aria-label={`${label} custom hex`}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            const n = normalizeHex(raw);
            if (n) onPick(n);
          }}
        />
        <input
          type="color"
          className="color-native"
          value={normalizeHex(value) || "#f97316"}
          onChange={(e) => {
            setDraft("");
            onPick(e.target.value);
          }}
          aria-label={`${label} picker`}
        />
      </div>
      {draft && !validDraft && (
        <p className="wz-field-error">
          Enter a 3 or 6 digit hex color, e.g. #f97316
        </p>
      )}
    </div>
  );
}

/** Tiny artboard that sketches the layout of a docs template. */
function TemplateArt({ template, primary, dark }) {
  return (
    <div
      className={`dc-tmpl-art${template === "sidebar" ? " has-side" : ""}${
        dark ? " is-dark" : ""
      }`}
      style={{ "--tmpl-primary": primary }}>
      <span className="dt-bar" />
      {template === "sidebar" ? (
        <>
          <span className="dt-side" />
          <span className="dt-body" />
        </>
      ) : (
        <>
          <span className="dt-head" />
          <span className="dt-body" />
        </>
      )}
    </div>
  );
}

function TemplateCard({ template, active, primary, dark, onSelect }) {
  return (
    <button
      type="button"
      className={`dc-tmpl-card${active ? " active" : ""}`}
      onClick={() => onSelect(template.id)}
      aria-pressed={active}>
      <TemplateArt template={template.id} primary={primary} dark={dark} />
      <span className="dc-tmpl-name">{template.label}</span>
      <span className="dc-tmpl-desc">{template.description}</span>
    </button>
  );
}

export default function DocsThemeStep({ model, update }) {
  const design = model.design;
  const dark = design.theme === "dark";

  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Quick themes</h3>
        <p className="wz-hint">One click sets the layout, colors, and font.</p>
        <div className="wz-theme-grid">
          {DOCS_THEMES.map((t) => {
            const active =
              design.template === t.template &&
              design.primary === t.primary &&
              design.accent === t.accent;
            return (
              <button
                key={t.id}
                type="button"
                className={`wz-theme-chip${active ? " active" : ""}`}
                onClick={() => applyTheme(update, t)}
                title={t.desc}
                aria-pressed={active}>
                <span
                  className="wz-theme-swatch"
                  style={{
                    background: `linear-gradient(135deg, ${t.primary} 0 50%, ${t.accent} 50% 100%)`,
                  }}
                  aria-hidden="true"
                />
                <span className="wz-theme-name">{t.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="wz-heading">Layout</h3>
        <p className="wz-hint">Pick how readers navigate your documentation.</p>
        <div className="dc-tmpl-grid">
          {DOCS_TEMPLATES.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              active={design.template === t.id}
              primary={design.primary}
              dark={dark}
              onSelect={(id) => update("design.template", id)}
            />
          ))}
        </div>
      </section>

      <section>
        <h3 className="wz-heading">Colors & type</h3>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <ColorControl
              label="Primary color"
              presets={COLOR_PRESETS}
              value={design.primary}
              onPick={(v) => update("design.primary", v)}
            />
          </GridItem>
          <GridItem xs={12}>
            <ColorControl
              label="Accent color"
              presets={ACCENT_PRESETS}
              value={design.accent}
              onPick={(v) => update("design.accent", v)}
            />
          </GridItem>
          <GridItem xs={12}>
            <Select
              label="Font"
              value={design.font}
              onChange={(e) => update("design.font", e.target.value)}
              options={FONTS.map((f) => ({ value: f.name, label: f.name }))}
            />
          </GridItem>
          <GridItem xs={12}>
            <span className="wz-label">Mode</span>
            <SegmentedControl
              block
              value={design.theme}
              onChange={(v) => update("design.theme", v)}
              options={THEME_MODES.map((m) => ({
                value: m.id,
                label: m.label,
              }))}
            />
          </GridItem>
        </Grid>
      </section>
    </div>
  );
}
