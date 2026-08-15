import { useState } from "react";
import {
  Divider,
  Grid,
  GridItem,
  Input,
  SegmentedControl,
  Select,
  Stack,
  Switch,
} from "naytak-react-ui";
import {
  ACCENT_PRESETS,
  COLOR_PRESETS,
  FONTS,
  SECTION_BACKGROUNDS,
  THEME_MODES,
} from "../../data/design.js";

const SECTION_LABELS = {
  about: "About",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  education: "Education",
  contact: "Contact",
};

const HEX_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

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
          value={normalizeHex(value) || "#2563eb"}
          onChange={(e) => {
            setDraft("");
            onPick(e.target.value);
          }}
          aria-label={`${label} picker`}
        />
      </div>
      {draft && !validDraft && (
        <p className="wz-field-error">
          Enter a 3 or 6 digit hex color, e.g. #2563eb
        </p>
      )}
    </div>
  );
}

function SectionBgPicker({ label, value, onChange, color, onColorChange }) {
  const isCustom = value === "custom";
  return (
    <div className="sec-theme-row">
      <span className="sec-theme-label">{label}</span>
      <SegmentedControl
        size="sm"
        block
        value={value || "default"}
        onChange={(v) => onChange(v)}
        aria-label={`${label} background`}
        options={SECTION_BACKGROUNDS.map((b) => ({
          value: b.id,
          label: b.label,
        }))}
      />
      {isCustom && (
        <span className="sec-theme-custom">
          <input
            type="color"
            className="sec-theme-color"
            value={normalizeHex(color) || "#2563eb"}
            onChange={(e) => onColorChange(e.target.value)}
            aria-label={`${label} custom background color`}
          />
          <span className="sec-theme-custom-hint">
            {normalizeHex(color) || "Pick a color"}
          </span>
        </span>
      )}
    </div>
  );
}

function SectionThemesEditor({ model, update }) {
  return (
    <div className="sec-themes">
      {Object.entries(SECTION_LABELS).map(([key, label]) => {
        const cfg = model.design.sectionThemes[key] || {};
        return (
          <SectionBgPicker
            key={key}
            label={label}
            value={cfg.bg || "default"}
            onChange={(v) => update(`design.sectionThemes.${key}.bg`, v)}
            color={cfg.color}
            onColorChange={(c) =>
              update(`design.sectionThemes.${key}.color`, c)
            }
          />
        );
      })}
    </div>
  );
}

/** Color step — site colors, font, and per-section appearance. */
export default function ColorStep({ model, update }) {
  const d = model.design;
  return (
    <div className="wz-step">
      <Stack spacing={4}>
        <section>
          <h3 className="wz-heading">Colors</h3>
          <Grid container spacing={3}>
            <GridItem xs={12}>
              <span className="wz-label">Color mode</span>
              <SegmentedControl
                options={THEME_MODES.map((m) => ({
                  value: m.id,
                  label: m.label,
                }))}
                value={d.theme}
                onChange={(v) => update("design.theme", v)}
              />
            </GridItem>
            <GridItem xs={12}>
              <ColorControl
                label="Primary color"
                presets={COLOR_PRESETS}
                value={d.primary}
                onPick={(v) => update("design.primary", v)}
              />
            </GridItem>
            <GridItem xs={12}>
              <ColorControl
                label="Accent color"
                presets={ACCENT_PRESETS}
                value={d.accent}
                onPick={(v) => update("design.accent", v)}
              />
            </GridItem>
            <GridItem xs={12}>
              <Select
                label="Font"
                value={d.font}
                onChange={(e) => update("design.font", e.target.value)}
                options={FONTS.map((f) => ({ value: f.name, label: f.name }))}
              />
            </GridItem>
          </Grid>
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Sections</h3>
          <p className="wz-hint">
            Choose which sections appear on your portfolio.
          </p>
          <Grid container spacing={2}>
            {Object.entries(SECTION_LABELS).map(([key, label]) => (
              <GridItem xs={12} sm={6} key={key}>
                <Switch
                  label={label}
                  checked={model.sections.enabled[key]}
                  onChange={(e) =>
                    update(`sections.enabled.${key}`, e.target.checked)
                  }
                />
              </GridItem>
            ))}
          </Grid>

          <div className="sec-themes-heading">
            <span className="wz-label">Section backgrounds</span>
            <p className="wz-hint">
              Give each section its own background. Use "Custom color" with care
              so text stays readable.
            </p>
          </div>
          <SectionThemesEditor model={model} update={update} />
        </section>
      </Stack>
    </div>
  );
}
