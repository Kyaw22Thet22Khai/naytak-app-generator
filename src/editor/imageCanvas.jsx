import { useRef, useState } from "react";
import { IconCopy, IconTrash } from "naytak-react-ui";
import {
  elementStyle,
  photoFilterString,
  iconPaths,
  shapeClipPath,
} from "./imageRender.js";
import { snapBox } from "./snap.js";

/** Render the visual content of one element (fills its absolute box). */
function ElementContent({ e }) {
  const p = e.props || {};
  switch (e.type) {
    case "text":
      return (
        <div
          className="img-el-text"
          style={{
            fontFamily: `'${p.font || "Inter"}', sans-serif`,
            fontSize: p.fontSize || 40,
            fontWeight: p.weight || 400,
            color: p.color || "#0f172a",
            textAlign: p.align || "left",
            letterSpacing: p.letterSpacing ? `${p.letterSpacing}px` : undefined,
            lineHeight: 1.2,
            background: p.bg,
            borderRadius: p.radius ?? undefined,
            padding: p.padding ?? undefined,
          }}>
          {p.text || "Text"}
        </div>
      );
    case "shape": {
      const shape = p.shape || "rect";
      const clip = shapeClipPath(shape);
      return (
        <div
          className="img-el-shape"
          style={{
            width: "100%",
            height: "100%",
            background: p.fill || "#f97316",
            clipPath: clip || undefined,
            borderRadius:
              shape === "circle"
                ? "50%"
                : !clip && p.radius !== undefined
                  ? `${p.radius}px`
                  : undefined,
          }}
        />
      );
    }
    case "icon":
      return (
        <div
          className="img-el-icon"
          style={{
            color: p.color || "#f97316",
            background: p.bg,
            borderRadius: p.radius ? `${p.radius}px` : undefined,
          }}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {iconPaths(p.icon).map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </div>
      );
    case "photo":
      return p.imageDataUrl ? (
        <img
          className="img-el-photo"
          src={p.imageDataUrl}
          alt=""
          style={{
            filter: photoFilterString(p.filter),
            borderRadius: p.radius ? `${p.radius}px` : undefined,
            border: p.borderWidth
              ? `${p.borderWidth}px solid ${p.borderColor || "#ffffff"}`
              : undefined,
          }}
        />
      ) : (
        <div className="img-photo-empty">Upload a photo</div>
      );
    default:
      return null;
  }
}

/**
 * The interactive canvas. The artboard is laid out at model-pixel size and
 * CSS-scaled to fit, so element positions/sizes/fonts stay in model units.
 */
export default function ImageCanvas({
  model,
  scale,
  selectedId,
  onSelect,
  onChange,
  onDuplicate,
  onRemove,
  interactive = true,
}) {
  const { w, h } = model.canvas;
  const artRef = useRef(null);
  const drag = useRef(null);
  const [guides, setGuides] = useState([]);

  const toModel = (clientX, clientY) => {
    const rect = artRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale,
    };
  };

  const selectEl = (ev, e) => {
    ev.stopPropagation();
    if (ev.button !== 0) return;
    onSelect(e.id);
    const start = toModel(ev.clientX, ev.clientY);
    drag.current = {
      mode: "move",
      id: e.id,
      sx: start.x,
      sy: start.y,
      ox: e.x,
      oy: e.y,
      w: e.w,
      h: e.h,
    };
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* pointer not active (synthetic event) — moves still handled via bubbles */
    }
  };

  const startResize = (ev) => {
    ev.stopPropagation();
    if (ev.button !== 0) return;
    const el = model.elements.find((x) => x.id === selectedId);
    if (!el) return;
    const start = toModel(ev.clientX, ev.clientY);
    drag.current = {
      mode: "resize",
      id: el.id,
      sx: start.x,
      sy: start.y,
      ow: el.w,
      oh: el.h,
    };
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* pointer not active (synthetic event) */
    }
  };

  const moveEl = (ev) => {
    const d = drag.current;
    if (!d || d.mode !== "move") return;
    const cur = toModel(ev.clientX, ev.clientY);
    const raw = {
      x: d.ox + (cur.x - d.sx),
      y: d.oy + (cur.y - d.sy),
      w: d.w,
      h: d.h,
    };
    // Hold Alt to move freely (no snapping).
    if (ev.altKey) {
      setGuides([]);
      onChange(d.id, { x: raw.x, y: raw.y });
      return;
    }
    const others = model.elements.filter((e) => e.id !== d.id);
    const snapped = snapBox(raw, others, { w, h }, 6 / scale);
    setGuides(snapped.guides);
    onChange(d.id, { x: snapped.x, y: snapped.y });
  };

  const resizeEl = (ev) => {
    const d = drag.current;
    if (!d || d.mode !== "resize") return;
    const cur = toModel(ev.clientX, ev.clientY);
    onChange(d.id, {
      w: Math.max(24, d.ow + (cur.x - d.sx)),
      h: Math.max(24, d.oh + (cur.y - d.sy)),
    });
  };

  const endDrag = () => {
    drag.current = null;
    setGuides([]);
  };

  const selected = model.elements.find((e) => e.id === selectedId) || null;
  const showTools = interactive && selected && (onDuplicate || onRemove);
  const selScreenX = selected ? selected.x * scale : 0;
  const selScreenY = selected ? selected.y * scale : 0;
  const toolsStyle = {
    left: Math.max(0, selScreenX),
    top: selScreenY >= 40 ? selScreenY - 38 : selScreenY + 6,
  };

  return (
    <div className="img-stage">
      <div
        className="img-art-scale"
        style={{ width: w * scale, height: h * scale }}>
        <div
          ref={artRef}
          className="img-art"
          style={{
            width: w,
            height: h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
          onPointerDown={interactive ? () => onSelect(null) : undefined}>
          <div
            className="img-art-content"
            style={{
              filter: photoFilterString(model.filter) || undefined,
            }}>
            <div className="img-bg" style={backgroundStyle(model)} />
            {model.elements.map((e) => (
              <div
                key={e.id}
                className={`img-el img-el--${e.type}`}
                style={elementStyle(e, 1)}
                onPointerDown={
                  interactive ? (ev) => selectEl(ev, e) : undefined
                }
                onPointerMove={interactive ? moveEl : undefined}
                onPointerUp={interactive ? endDrag : undefined}
                onPointerCancel={interactive ? endDrag : undefined}>
                <ElementContent e={e} />
              </div>
            ))}
          </div>
          {interactive && selected && (
            <div className="img-selection" style={elementStyle(selected, 1)}>
              <div
                className="img-resize"
                onPointerDown={startResize}
                onPointerMove={resizeEl}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              />
            </div>
          )}
          {interactive &&
            guides.map((g, i) => (
              <div
                key={`${g.o}-${g.p}-${i}`}
                className="img-guide"
                style={
                  g.o === "v"
                    ? { left: g.p, top: 0, width: 1 / scale, height: h }
                    : { top: g.p, left: 0, height: 1 / scale, width: w }
                }
              />
            ))}
        </div>
        {showTools && (
          <div
            className="img-el-tools"
            style={toolsStyle}
            onPointerDown={(ev) => ev.stopPropagation()}>
            {onDuplicate && (
              <button
                type="button"
                title="Duplicate (Ctrl+D)"
                aria-label="Duplicate element"
                onClick={() => onDuplicate(selected.id)}>
                <IconCopy size={15} />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                className="danger"
                title="Delete (Del)"
                aria-label="Delete element"
                onClick={() => onRemove(selected.id)}>
                <IconTrash size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function backgroundStyle(model) {
  const bg = model.background;
  if (bg.type === "gradient") {
    return {
      background: `linear-gradient(${bg.angle ?? 135}deg, ${bg.color || "#ffffff"}, ${bg.color2 || bg.color || "#ffffff"})`,
    };
  }
  if (bg.type === "image" && bg.imageDataUrl) {
    return {
      backgroundImage: `url(${bg.imageDataUrl})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { background: bg.color || "#ffffff" };
}
