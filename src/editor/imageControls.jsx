import { useState } from "react";
import { Input } from "naytak-react-ui";
import { ImageUpload } from "../wizard/ui.jsx";

export { ImageUpload };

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
export function ColorControl({ label, presets, value, onPick }) {
  const [draft, setDraft] = useState("");
  const validDraft = normalizeHex(draft);
  return (
    <div className="color-control">
      <span className="ip-label">{label}</span>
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
        <p className="wz-field-error">Enter a 3 or 6 digit hex color</p>
      )}
    </div>
  );
}
