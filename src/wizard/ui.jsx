import { useRef, useState } from "react";
import {
  Button,
  Input,
  IconPlus,
  IconTrash,
  IconUpload,
} from "naytak-react-ui";
import { fileToResizedDataUrl } from "./imageUtils.js";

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
