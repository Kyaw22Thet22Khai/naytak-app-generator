/**
 * The freeform artboard (canvas) for a single page.
 * Handles selection, drag-to-move, and corner-resize via pointer events.
 */

import { useRef } from "react";
import { CANVAS_W } from "../model/website.js";
import { elementStyle, textEditorStyle } from "./elementData.js";
import ElementContent from "./renderElement.jsx";

function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

export default function Canvas({
  page,
  zoom = 1,
  selectedIds = [],
  editingId,
  overlay,
  onSelect,
  onMoveElements,
  onResizeElement,
  onStartEdit,
  onEditText,
  onEndEdit,
}) {
  const dragRef = useRef(null);
  const pageH = page.height || 900;
  const editableTypes = ["heading", "text", "button"];
  const primaryId = selectedIds[selectedIds.length - 1];
  const selectedEl = page.elements.find((e) => e.id === primaryId);
  const selectedSet = new Set(selectedIds);

  const beginMove = (e, el) => {
    e.stopPropagation();
    if (editingId === el.id) return;
    const additive = e.shiftKey || e.ctrlKey || e.metaKey;
    const already = selectedIds.includes(el.id);
    const moveIds = already
      ? selectedIds
      : additive
        ? [...selectedIds, el.id]
        : [el.id];
    // Only update the selection when starting on a not-yet-selected element;
    // dragging an already-selected element keeps the whole multi-selection.
    if (!already) onSelect(el.id, additive);
    const orig = moveIds
      .map((id) => {
        const target = page.elements.find((x) => x.id === id);
        return target
          ? { id, x: target.x, y: target.y, w: target.w, h: target.h }
          : null;
      })
      .filter(Boolean);
    dragRef.current = {
      mode: "move",
      startX: e.clientX,
      startY: e.clientY,
      orig,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const beginResize = (e, el) => {
    e.stopPropagation();
    onSelect(el.id, false);
    dragRef.current = {
      mode: "resize",
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      orig: [{ id: el.id, x: el.x, y: el.y, w: el.w, h: el.h }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / zoom;
    const dy = (e.clientY - d.startY) / zoom;
    if (d.mode === "move") {
      const patches = {};
      for (const o of d.orig) {
        patches[o.id] = {
          x: Math.round(clamp(o.x + dx, 0, CANVAS_W - o.w)),
          y: Math.round(clamp(o.y + dy, 0, pageH - o.h)),
        };
      }
      onMoveElements(patches);
    } else {
      const o = d.orig[0];
      onResizeElement(d.id, {
        w: Math.max(24, Math.round(o.w + dx)),
        h: Math.max(24, Math.round(o.h + dy)),
      });
    }
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const stopEditingKey = (e) => {
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onEndEdit();
    } else if (e.key === "Escape") {
      onEndEdit();
    }
  };

  return (
    <div
      className="ws-canvas"
      style={{
        width: CANVAS_W,
        height: pageH,
        background: page.bg || "#ffffff",
        transform: `scale(${zoom})`,
      }}
      onPointerDown={() => onSelect(null)}>
      {overlay}
      {page.elements.map((el) => {
        const selected = selectedSet.has(el.id);
        const editing = el.id === editingId;
        return (
          <div
            key={el.id}
            className={`ws-element${selected ? " selected" : ""}`}
            style={elementStyle(el)}
            onPointerDown={(e) => beginMove(e, el)}
            onPointerMove={handleMove}
            onPointerUp={endDrag}
            onDoubleClick={(e) => {
              e.stopPropagation();
              if (editableTypes.includes(el.type)) onStartEdit(el.id);
            }}>
            <ElementContent el={el} />
            {editing ? (
              <textarea
                className="ws-inline-editor"
                autoFocus
                value={el.props?.text || ""}
                onChange={(e) => onEditText(el.id, e.target.value)}
                onBlur={onEndEdit}
                onPointerDown={(e) => e.stopPropagation()}
                onKeyDown={stopEditingKey}
                style={textEditorStyle(el)}
              />
            ) : null}
          </div>
        );
      })}
      {selectedEl && editingId !== selectedEl.id && (
        <div
          className="ws-selection"
          style={{
            left: selectedEl.x,
            top: selectedEl.y,
            width: selectedEl.w,
            height: selectedEl.h,
          }}>
          <div
            className="ws-resize-handle"
            onPointerDown={(e) => beginResize(e, selectedEl)}
            onPointerMove={handleMove}
            onPointerUp={endDrag}
          />
        </div>
      )}
    </div>
  );
}
