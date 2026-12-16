/**
 * Right panel: edit the selected element, or page/site settings when
 * nothing is selected.
 */

import { useState } from "react";
import {
  Button,
  Input,
  Select,
  Textarea,
  IconAlignLeft,
  IconAlignCenter,
  IconAlignRight,
  IconBold,
  IconItalic,
  IconCopy,
  IconTrash,
  IconArrowUp,
  IconArrowDown,
} from "naytak-react-ui";
import { COLOR_PRESETS, FONTS } from "../data/design.js";
import { ICONS, WEBSITE_THEMES } from "../data/websiteDesign.js";
import { ImageUpload } from "../wizard/ui.jsx";

const HEX_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

function normalizeHex(value) {
  const s = String(value || "").trim();
  const n = s.startsWith("#") ? s : `#${s}`;
  return HEX_RE.test(n) ? n.toLowerCase() : null;
}

function NumRow({ label, value, onChange, min = 0, max = 1200 }) {
  return (
    <label className="ws-prop-row">
      <span className="ws-prop-label">{label}</span>
      <input
        type="number"
        value={Math.round(value)}
        min={min}
        max={max}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) onChange(n);
        }}
      />
    </label>
  );
}

function TextRow({ label, value, onChange, placeholder }) {
  return (
    <div className="ws-prop-row">
      <span className="ws-prop-label">{label}</span>
      <Input
        size="sm"
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ColorRow({ label, value = "#000000", onChange }) {
  const [draft, setDraft] = useState("");
  const valid = normalizeHex(value) || "#2563eb";
  return (
    <div className="ws-prop-row">
      <span className="ws-prop-label">{label}</span>
      <div className="ws-swatches">
        {COLOR_PRESETS.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`ws-swatch${value === c.value ? " selected" : ""}`}
            style={{ background: c.value }}
            onClick={() => {
              setDraft("");
              onChange(c.value);
            }}
            aria-label={`${c.name} ${c.value}`}
            title={c.name}
          />
        ))}
      </div>
      <div className="ws-color-row">
        <input
          type="color"
          value={valid}
          aria-label={`${label} picker`}
          onChange={(e) => {
            setDraft("");
            onChange(e.target.value);
          }}
        />
        <input
          type="text"
          value={draft}
          placeholder={value}
          aria-label={`${label} hex`}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            const n = normalizeHex(raw);
            if (n) onChange(n);
          }}
        />
      </div>
    </div>
  );
}

function FontRow({ label = "Font", value, onChange }) {
  return (
    <div className="ws-prop-row">
      <span className="ws-prop-label">{label}</span>
      <Select
        size="sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}>
        {FONTS.map((f) => (
          <option key={f.name} value={f.name}>
            {f.name}
          </option>
        ))}
      </Select>
    </div>
  );
}

function AlignRow({ value, onChange }) {
  const items = [
    { v: "left", Icon: IconAlignLeft },
    { v: "center", Icon: IconAlignCenter },
    { v: "right", Icon: IconAlignRight },
  ];
  return (
    <div className="ws-prop-row">
      <span className="ws-prop-label">Alignment</span>
      <div className="ws-text-tools">
        {items.map(({ v, Icon }) => (
          <button
            key={v}
            type="button"
            className={`ws-text-tool${value === v ? " active" : ""}`}
            aria-label={`Align ${v}`}
            onClick={() => onChange(v)}>
            <Icon size={16} />
          </button>
        ))}
      </div>
    </div>
  );
}

function StyleRow({ props, onChange }) {
  const toggle = (key) => onChange({ [key]: !props[key] });
  return (
    <div className="ws-prop-row">
      <span className="ws-prop-label">Style</span>
      <div className="ws-text-tools">
        <button
          type="button"
          className={`ws-text-tool${props.weight === "700" || props.weight === "800" ? " active" : ""}`}
          aria-label="Bold"
          title="Bold"
          onClick={() =>
            onChange({
              weight:
                props.weight === "700" || props.weight === "800"
                  ? "400"
                  : "700",
            })
          }>
          <IconBold size={16} />
        </button>
        <button
          type="button"
          className={`ws-text-tool${props.italic ? " active" : ""}`}
          aria-label="Italic"
          title="Italic"
          onClick={() => toggle("italic")}>
          <IconItalic size={16} />
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="ws-prop-section">
      <h3 className="ws-prop-title">{title}</h3>
      {children}
    </div>
  );
}

export default function PropertiesPanel({
  model,
  activePage,
  selected,
  selectedIds = [],
  updateProps,
  updateRect,
  updatePage,
  updateSite,
  applyTheme,
  duplicateSelected,
  deleteSelected,
  reorder,
}) {
  const p = selected?.props || {};
  const multi = selectedIds.length > 1;

  if (multi && selected) {
    return (
      <div className="ws-props">
        <Section title={`Selection · ${selectedIds.length} elements`}>
          <p className="ws-prop-label" style={{ margin: 0 }}>
            Changes below apply to every selected element.
          </p>
        </Section>
        <Section title="Style">
          <ColorRow
            label="Color"
            value={p.color}
            onChange={(v) => updateProps({ color: v })}
          />
          <NumRow
            label="Size (px)"
            value={p.fontSize}
            min={8}
            max={200}
            onChange={(v) => updateProps({ fontSize: v })}
          />
        </Section>
        <Section title="Arrange">
          <div className="ws-actions">
            <Button size="sm" variant="light" onClick={() => reorder(false)}>
              <IconArrowDown size={15} /> Back
            </Button>
            <Button size="sm" variant="light" onClick={() => reorder(true)}>
              <IconArrowUp size={15} /> Front
            </Button>
            <Button size="sm" variant="light" onClick={duplicateSelected}>
              <IconCopy size={15} /> Duplicate
            </Button>
            <Button size="sm" variant="light" onClick={deleteSelected}>
              <IconTrash size={15} /> Delete
            </Button>
          </div>
          <p className="ws-prop-label" style={{ marginTop: 10 }}>
            Shift-click elements on the canvas to build the selection; drag
            moves them together.
          </p>
        </Section>
      </div>
    );
  }

  if (!selected) {
    return (
      <div className="ws-props">
        <Section title="Page">
          <TextRow
            label="Name"
            value={activePage.name}
            onChange={(v) => updatePage({ name: v })}
          />
          <NumRow
            label="Height (px)"
            value={activePage.height}
            max={2400}
            onChange={(v) => updatePage({ height: v })}
          />
          <ColorRow
            label="Background"
            value={activePage.bg}
            onChange={(v) => updatePage({ bg: v })}
          />
        </Section>
        <Section title="Site">
          <TextRow
            label="Site title"
            value={model.meta.title}
            onChange={(v) => updateSite("meta.title", v)}
          />
          <FontRow
            value={model.design.font}
            onChange={(v) => updateSite("design.font", v)}
          />
        </Section>
        <Section title="Themes">
          <p className="ws-prop-label" style={{ margin: "0 0 8px" }}>
            One click sets the font and colors for the whole site.
          </p>
          <div className="wz-theme-grid">
            {WEBSITE_THEMES.map((t) => {
              const active =
                model.design.font === t.font &&
                model.design.pageBg === t.pageBg &&
                model.design.navText === t.navText;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`wz-theme-chip${active ? " active" : ""}`}
                  onClick={() => applyTheme?.(t)}
                  title={t.desc}
                  aria-pressed={active}>
                  <span
                    className="wz-theme-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${t.pageBg} 0 50%, ${t.navText} 50% 100%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="wz-theme-name">{t.name}</span>
                </button>
              );
            })}
          </div>
        </Section>
        <div className="ws-prop-section">
          <p className="ws-prop-label" style={{ margin: 0 }}>
            Tip: click an element on the canvas to edit it, or drag elements
            from the left panel. Double-click text to edit in place.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="ws-props">
      <Section title="Transform">
        <div className="ws-num-grid">
          <NumRow
            label="X"
            value={selected.x}
            max={1200}
            onChange={(v) => updateRect({ x: v })}
          />
          <NumRow
            label="Y"
            value={selected.y}
            max={2400}
            onChange={(v) => updateRect({ y: v })}
          />
          <NumRow
            label="W"
            value={selected.w}
            min={24}
            max={1200}
            onChange={(v) => updateRect({ w: v })}
          />
          <NumRow
            label="H"
            value={selected.h}
            min={24}
            max={1200}
            onChange={(v) => updateRect({ h: v })}
          />
        </div>
      </Section>

      {selected.type === "heading" || selected.type === "text" ? (
        <Section title="Text">
          <div className="ws-prop-row">
            <span className="ws-prop-label">Content</span>
            <Textarea
              size="sm"
              rows={3}
              value={p.text || ""}
              onChange={(e) => updateProps({ text: e.target.value })}
            />
          </div>
          <FontRow value={p.font} onChange={(v) => updateProps({ font: v })} />
          <NumRow
            label="Size (px)"
            value={p.fontSize}
            min={8}
            max={200}
            onChange={(v) => updateProps({ fontSize: v })}
          />
          <ColorRow
            label="Color"
            value={p.color}
            onChange={(v) => updateProps({ color: v })}
          />
          <AlignRow
            value={p.align}
            onChange={(v) => updateProps({ align: v })}
          />
          <StyleRow props={p} onChange={updateProps} />
        </Section>
      ) : null}

      {selected.type === "button" ? (
        <Section title="Button">
          <TextRow
            label="Text"
            value={p.text}
            onChange={(v) => updateProps({ text: v })}
          />
          <TextRow
            label="Link (optional)"
            value={p.href}
            placeholder="https://…"
            onChange={(v) => updateProps({ href: v })}
          />
          <FontRow value={p.font} onChange={(v) => updateProps({ font: v })} />
          <NumRow
            label="Size (px)"
            value={p.fontSize}
            min={8}
            max={120}
            onChange={(v) => updateProps({ fontSize: v })}
          />
          <ColorRow
            label="Background"
            value={p.bg}
            onChange={(v) => updateProps({ bg: v })}
          />
          <ColorRow
            label="Text color"
            value={p.color}
            onChange={(v) => updateProps({ color: v })}
          />
          <NumRow
            label="Corner radius"
            value={p.radius}
            min={0}
            max={999}
            onChange={(v) => updateProps({ radius: v })}
          />
          <AlignRow
            value={p.align}
            onChange={(v) => updateProps({ align: v })}
          />
          <StyleRow props={p} onChange={updateProps} />
        </Section>
      ) : null}

      {selected.type === "image" ? (
        <Section title="Image">
          <ImageUpload
            label="Image"
            value={p.src || ""}
            onChange={(v) => updateProps({ src: v })}
            hint="Uploaded images are embedded, so the site stays self-contained."
          />
          <NumRow
            label="Corner radius"
            value={p.radius}
            min={0}
            max={200}
            onChange={(v) => updateProps({ radius: v })}
          />
          <TextRow
            label="Alt text"
            value={p.alt}
            onChange={(v) => updateProps({ alt: v })}
          />
        </Section>
      ) : null}

      {selected.type === "shape" ? (
        <Section title="Shape">
          <ColorRow
            label="Fill"
            value={p.bg}
            onChange={(v) => updateProps({ bg: v })}
          />
          <NumRow
            label="Corner radius"
            value={p.radius}
            min={0}
            max={600}
            onChange={(v) => updateProps({ radius: v })}
          />
        </Section>
      ) : null}

      {selected.type === "divider" ? (
        <Section title="Divider">
          <ColorRow
            label="Color"
            value={p.bg}
            onChange={(v) => updateProps({ bg: v })}
          />
          <NumRow
            label="Thickness (px)"
            value={p.thickness}
            min={1}
            max={20}
            onChange={(v) => updateProps({ thickness: v })}
          />
        </Section>
      ) : null}

      {selected.type === "icon" ? (
        <Section title="Icon">
          <div className="ws-prop-row">
            <span className="ws-prop-label">Icon</span>
            <div className="ws-icon-grid">
              {ICONS.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className={`ws-icon-btn${p.icon === i.id ? " active" : ""}`}
                  title={i.label}
                  aria-label={i.label}
                  onClick={() => updateProps({ icon: i.id })}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true">
                    {i.paths.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <ColorRow
            label="Color"
            value={p.color}
            onChange={(v) => updateProps({ color: v })}
          />
          <ColorRow
            label="Background"
            value={p.bg}
            onChange={(v) => updateProps({ bg: v })}
          />
          <NumRow
            label="Corner radius"
            value={p.radius}
            min={0}
            max={200}
            onChange={(v) => updateProps({ radius: v })}
          />
        </Section>
      ) : null}

      {selected.type === "list" ? (
        <Section title="List">
          <div className="ws-prop-row">
            <span className="ws-prop-label">Items (one per line)</span>
            <Textarea
              size="sm"
              rows={5}
              value={(p.items || []).join("\n")}
              onChange={(e) =>
                updateProps({ items: e.target.value.split("\n") })
              }
            />
          </div>
          <FontRow value={p.font} onChange={(v) => updateProps({ font: v })} />
          <NumRow
            label="Size (px)"
            value={p.fontSize}
            min={10}
            max={64}
            onChange={(v) => updateProps({ fontSize: v })}
          />
          <ColorRow
            label="Text color"
            value={p.color}
            onChange={(v) => updateProps({ color: v })}
          />
          <ColorRow
            label="Marker color"
            value={p.markerColor}
            onChange={(v) => updateProps({ markerColor: v })}
          />
          <NumRow
            label="Spacing (px)"
            value={p.gap}
            min={0}
            max={48}
            onChange={(v) => updateProps({ gap: v })}
          />
        </Section>
      ) : null}

      {selected.type === "video" ? (
        <Section title="Video">
          <TextRow
            label="Video URL"
            value={p.src}
            placeholder="https://www.youtube.com/watch?v=… or file.mp4"
            onChange={(v) => updateProps({ src: v })}
          />
          <NumRow
            label="Corner radius"
            value={p.radius}
            min={0}
            max={200}
            onChange={(v) => updateProps({ radius: v })}
          />
          <div className="ws-prop-row">
            <p className="ws-prop-label" style={{ margin: 0 }}>
              Paste a YouTube link to embed it, or a direct .mp4 / .webm URL.
              The generated site stays fully static.
            </p>
          </div>
        </Section>
      ) : null}

      <Section title="Arrange">
        <div className="ws-actions">
          <Button
            size="sm"
            variant="light"
            onClick={() => reorder(false)}
            title="Send to back">
            <IconArrowDown size={15} /> Back
          </Button>
          <Button
            size="sm"
            variant="light"
            onClick={() => reorder(true)}
            title="Bring to front">
            <IconArrowUp size={15} /> Front
          </Button>
          <Button size="sm" variant="light" onClick={duplicateSelected}>
            <IconCopy size={15} /> Duplicate
          </Button>
          <Button size="sm" variant="light" onClick={deleteSelected}>
            <IconTrash size={15} /> Delete
          </Button>
        </div>
      </Section>
    </div>
  );
}
