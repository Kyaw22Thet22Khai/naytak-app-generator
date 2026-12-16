import { useRef, useState } from "react";
import {
  Button,
  Input,
  IconPlus,
  IconTrash,
  IconUpload,
  IconSparkles,
} from "naytak-react-ui";
import { fileToResizedDataUrl } from "./imageUtils.js";

/**
 * Friendly first-run helper shown at the top of step 1 when the model is
 * still untouched. Points new users at the fastest way to understand the
 * tool — loading a ready-made sample — without getting in the way.
 */
export function FirstRunBanner({ onLoadSample }) {
  return (
    <div className="wz-firstrun">
      <div className="wz-firstrun-text">
        <strong>New here? 👋</strong>
        <span>
          Fill in the fields to build your site — or load a sample to see how
          it all fits together.
        </span>
      </div>
      {onLoadSample && (
        <Button
          size="sm"
          variant="light"
          onClick={onLoadSample}
          type="button"
          className="wz-firstrun-btn">
          <IconSparkles size={16} /> Load sample
        </Button>
      )}
    </div>
  );
}

/**
 * Consistent header shown at the top of every wizard step: a progress pill
 * ("Step 2 of 6"), the step title, and a one-line description of what the
 * step is for. Driven by each wizard's step metadata so all generators read
 * the same way.
 */
export function StepHeader({ index, total, title, desc }) {
  return (
    <div className="wz-step-header">
      <span className="wz-step-count">
        Step {index + 1} of {total}
      </span>
      <h2 className="wz-step-title">{title}</h2>
      {desc ? <p className="wz-step-desc">{desc}</p> : null}
    </div>
  );
}

/**
 * Live character counter shown under length-sensitive fields (taglines, meta
 * descriptions…). Gently flags when the text runs past the recommended length
 * so the generated site reads and shares well.
 */
export function CharCount({ value, recommended, hint }) {
  const len = (value || "").length;
  const over = recommended && len > recommended;
  return (
    <p className={`wz-charcount${over ? " wz-charcount--over" : ""}`}>
      <span className="wz-charcount-num">
        {len}
        {recommended ? ` / ${recommended}` : ""}
      </span>
      {over
        ? " · a little long — shorter usually reads better"
        : hint
          ? ` · ${hint}`
          : ""}
    </p>
  );
}

/** Small destructive button used to remove list items. */
export function RemoveButton({ onClick, label = "Remove" }) {
  return (
    <Button
      variant="light"
      size="sm"
      onClick={onClick}
      aria-label={label}
      type="button">
      <IconTrash size={16} />
    </Button>
  );
}

/** Input + Add button for editing string[] lists (tech stacks, bullets…). */
export function TagAdder({ tags, onChange, placeholder = "Add…" }) {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim();
    if (!v) return;
    onChange([...(tags || []), v]);
    setValue("");
  };
  return (
    <div className="tag-adder">
      <Input
        size="sm"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
      />
      <Button size="sm" variant="light" onClick={add} type="button">
        <IconPlus size={16} /> Add
      </Button>
    </div>
  );
}

/** Renders existing string tags with a remove affordance. */
export function TagList({ tags, onRemove }) {
  if (!tags?.length) return null;
  return (
    <div className="tag-list">
      {tags.map((t, i) => (
        <span key={`${t}-${i}`} className="wz-tag">
          {t}
          <button
            type="button"
            aria-label={`Remove ${t}`}
            onClick={() => onRemove(i)}>
            ×
          </button>
        </span>
      ))}
    </div>
  );
}

/** Wraps a form field; shows an inline error message when invalid. */
export function WzField({ error, children }) {
  return (
    <div className={`wz-field${error ? " wz-invalid" : ""}`}>
      {children}
      {error ? <p className="wz-field-error">{error}</p> : null}
    </div>
  );
}

/** File upload that produces a resized data URL (avatar / project images). */
export function ImageUpload({ label, value, onChange, hint }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const handleFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err.message || "Could not upload that image.");
    }
  };
  return (
    <div className="img-upload">
      {label && <span className="wz-label">{label}</span>}
      {value ? (
        <div className="img-upload-preview">
          <img src={value} alt={label || "Uploaded image"} />
          <Button
            size="sm"
            variant="light"
            onClick={() => onChange("")}
            type="button">
            <IconTrash size={14} /> Remove
          </Button>
        </div>
      ) : (
        <button
          type="button"
          className="img-upload-drop"
          onClick={() => inputRef.current?.click()}>
          <IconUpload size={18} /> Click to upload an image
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        hidden
      />
      {hint && <p className="wz-hint">{hint}</p>}
      {error && <p className="wz-field-error">{error}</p>}
    </div>
  );
}
