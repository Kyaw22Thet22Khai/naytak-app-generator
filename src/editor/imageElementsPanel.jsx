import { useMemo, useState } from "react";
import {
  Button,
  Collapse,
  Stack,
  IconType,
  IconSquare,
  IconSparkles,
  IconImage,
  IconPlus,
} from "naytak-react-ui";
import { IMAGE_SIZES, IMAGE_TEMPLATES } from "../data/imageDesign.js";
import { ICONS } from "../data/websiteDesign.js";
import { SHAPE_OPTIONS, shapeClipPath } from "./imageRender.js";
import ImageCanvas from "./imageCanvas.jsx";

const INSERT_ITEMS = [
  { type: "text", label: "Text", icon: IconType },
  { type: "photo", label: "Photo", icon: IconImage },
  { type: "icon", label: "Icon", icon: IconSparkles, picker: true },
  { type: "shape", label: "Shape", icon: IconSquare, picker: true },
];

export default function ImageElementsPanel({
  model,
  onAdd,
  onApplyTemplate,
  onResizeCanvas,
}) {
  const currentSize = useMemo(
    () =>
      IMAGE_SIZES.find(
        (s) => s.w === model.canvas.w && s.h === model.canvas.h,
      ) || null,
    [model.canvas.w, model.canvas.h],
  );

  // Exclusive accordion — only one section open at a time.
  const [openSection, setOpenSection] = useState("insert");
  const toggle = (key) => (next) => setOpenSection(next ? key : null);

  // Which insert gallery (shape / icon) is open, if any.
  const [picker, setPicker] = useState(null);
  const pick = (type, props) => {
    onAdd(type, props);
    setPicker(null);
  };

  return (
    <div className="iel-panel">
      <div className="iel-scroll">
        <Collapse
          title="Insert"
          open={openSection === "insert"}
          onToggle={toggle("insert")}>
          <div className="iel-grid">
            {INSERT_ITEMS.map((it) => {
              const Icon = it.icon;
              const open = picker === it.type;
              return (
                <button
                  key={it.type}
                  type="button"
                  className={`iel-insert${open ? " active" : ""}`}
                  aria-expanded={it.picker ? open : undefined}
                  onClick={() =>
                    it.picker
                      ? setPicker(open ? null : it.type)
                      : onAdd(it.type)
                  }>
                  <span className="iel-insert-icon">
                    <Icon size={18} />
                  </span>
                  <span>
                    {it.label}
                    {it.picker ? " ▾" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          {picker === "shape" && (
            <div className="iel-picker">
              <p className="iel-picker-head">Pick a shape</p>
              <div className="iel-picker-grid">
                {SHAPE_OPTIONS.map((s) => {
                  const clip = shapeClipPath(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className="iel-pick-btn"
                      title={s.label}
                      aria-label={s.label}
                      onClick={() => pick("shape", { shape: s.id })}>
                      <span
                        className="iel-pick-shape"
                        style={{
                          clipPath: clip || undefined,
                          borderRadius:
                            s.id === "circle"
                              ? "50%"
                              : s.id === "rect"
                                ? "3px"
                                : 0,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {picker === "icon" && (
            <div className="iel-picker">
              <p className="iel-picker-head">Pick an icon</p>
              <div className="iel-picker-grid">
                {ICONS.map((ic) => (
                  <button
                    key={ic.id}
                    type="button"
                    className="iel-pick-btn"
                    title={ic.label}
                    aria-label={ic.label}
                    onClick={() => pick("icon", { icon: ic.id })}>
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      {ic.paths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Collapse>

        <Collapse
          title="Canvas size"
          open={openSection === "canvas"}
          onToggle={toggle("canvas")}>
          <div className="iel-sizes">
            {IMAGE_SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`iel-size${
                  currentSize && currentSize.id === s.id ? " active" : ""
                }`}
                onClick={() => onResizeCanvas(s)}>
                <span className="iel-size-name">{s.label}</span>
                <span className="iel-size-meta">
                  {s.w}×{s.h} · {s.hint}
                </span>
              </button>
            ))}
          </div>
        </Collapse>

        <Collapse
          title="Templates"
          open={openSection === "templates"}
          onToggle={toggle("templates")}>
          <Stack spacing={2}>
            {IMAGE_TEMPLATES.map((tpl) => (
              <TemplateCard key={tpl.id} tpl={tpl} onApply={onApplyTemplate} />
            ))}
          </Stack>
        </Collapse>
      </div>
    </div>
  );
}

function TemplateCard({ tpl, onApply }) {
  const built = useMemo(() => tpl.build(), [tpl]);
  const model = useMemo(
    () => ({
      canvas: built.canvas,
      background: built.background,
      elements: built.elements,
    }),
    [built],
  );
  // Fit the mini preview inside the stacked thumb (full-width x 84px).
  const scale = Math.min(176 / model.canvas.w, 76 / model.canvas.h);

  return (
    <div className="iel-template">
      <div className="iel-thumb">
        <ImageCanvas model={model} scale={scale} />
      </div>
      <div className="iel-template-meta">
        <span className="iel-template-name">{tpl.name}</span>
        <span className="iel-template-hint">{tpl.hint}</span>
      </div>
      <Button size="sm" variant="secondary" onClick={() => onApply(tpl)}>
        <IconPlus size={14} /> Use
      </Button>
    </div>
  );
}
