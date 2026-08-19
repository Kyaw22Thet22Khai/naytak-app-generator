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
import ImageCanvas from "./imageCanvas.jsx";

const INSERT_ITEMS = [
  { type: "text", label: "Text", icon: IconType },
  { type: "shape", label: "Shape", icon: IconSquare },
  { type: "icon", label: "Icon", icon: IconSparkles },
  { type: "photo", label: "Photo", icon: IconImage },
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
              return (
                <button
                  key={it.type}
                  type="button"
                  className="iel-insert"
                  onClick={() => onAdd(it.type)}>
                  <span className="iel-insert-icon">
                    <Icon size={18} />
                  </span>
                  <span>{it.label}</span>
                </button>
              );
            })}
          </div>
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
