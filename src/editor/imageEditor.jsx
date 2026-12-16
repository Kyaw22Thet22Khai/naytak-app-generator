import { useEffect, useRef, useState } from "react";
import {
  Button,
  Input,
  toast,
  IconCopy,
  IconDownload,
  IconImage,
  IconRedo,
  IconUndo,
} from "naytak-react-ui";
import {
  createImageElement,
  imageSlug,
  DEFAULT_FILTER,
  updateElement,
  updateElementProps,
  addElement,
  removeElement,
  duplicateElement,
  reorderElement,
} from "../model/image.js";
import {
  downloadImage,
  imageExtension,
  copyImageToClipboard,
} from "../generator/imageGenerator.js";
import ImageCanvas from "./imageCanvas.jsx";
import ImageElementsPanel from "./imageElementsPanel.jsx";
import ImagePropertiesPanel from "./imagePropertiesPanel.jsx";
import "./imageEditor.css";

const HISTORY_LIMIT = 120;

export default function ImageEditor({ model, setModel }) {
  const [selectedId, setSelectedId] = useState(null);
  const [stageW, setStageW] = useState(0);
  const [busy, setBusy] = useState(false);
  const [exportFormat, setExportFormat] = useState("png");
  const [exportScale, setExportScale] = useState(1);
  const [historyState, setHistoryState] = useState({
    canUndo: false,
    canRedo: false,
  });
  const stageRef = useRef(null);

  // Undo / redo history (full-model snapshots, coalesced while dragging/typing).
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const lastPushRef = useRef(0);
  const modelRef = useRef(model);
  const ownChangeRef = useRef(false);

  useEffect(() => {
    modelRef.current = model;
    if (ownChangeRef.current) {
      ownChangeRef.current = false;
    } else {
      // External change (Reset / Load sample) — clear history.
      pastRef.current = [];
      futureRef.current = [];
    }
  }, [model]);

  // Fit the artboard to the stage width.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      setStageW(entries[0].contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale =
    stageW > 0
      ? Math.min(2.5, Math.max(0.1, (stageW - 48) / model.canvas.w))
      : 0.2;

  const pushHistory = (force) => {
    const now = Date.now();
    if (!force && now - lastPushRef.current < 600) return;
    lastPushRef.current = now;
    pastRef.current = [...pastRef.current, modelRef.current].slice(
      -HISTORY_LIMIT,
    );
    futureRef.current = [];
    setHistoryState({ canUndo: true, canRedo: false });
  };

  const apply = (mutator, force = false) => {
    pushHistory(force);
    ownChangeRef.current = true;
    setModel(mutator);
  };

  const undo = () => {
    const prev = pastRef.current[pastRef.current.length - 1];
    if (prev === undefined) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [...futureRef.current, modelRef.current].slice(
      -HISTORY_LIMIT,
    );
    ownChangeRef.current = true;
    setModel(() => prev);
    setHistoryState({
      canUndo: pastRef.current.length > 0,
      canRedo: true,
    });
  };

  const redo = () => {
    const next = futureRef.current[futureRef.current.length - 1];
    if (next === undefined) return;
    futureRef.current = futureRef.current.slice(0, -1);
    pastRef.current = [...pastRef.current, modelRef.current].slice(
      -HISTORY_LIMIT,
    );
    ownChangeRef.current = true;
    setModel(() => next);
    setHistoryState({
      canUndo: true,
      canRedo: futureRef.current.length > 0,
    });
  };

  // ---- element ops ----
  const patchElement = (id, patch) =>
    apply((m) => ({ ...m, elements: updateElement(m.elements, id, patch) }));
  const patchProps = (id, patch) =>
    apply((m) => ({
      ...m,
      elements: updateElementProps(m.elements, id, patch),
    }));
  const handleAdd = (type, extraProps) => {
    const element = createImageElement(type, model.canvas);
    if (extraProps) element.props = { ...element.props, ...extraProps };
    apply((m) => ({ ...m, elements: addElement(m.elements, element) }), true);
    setSelectedId(element.id);
  };
  const handleDuplicate = (id) => {
    const next = duplicateElement(model.elements, id);
    apply((m) => ({ ...m, elements: next }), true);
  };
  const handleRemove = (id) => {
    apply((m) => ({ ...m, elements: removeElement(m.elements, id) }), true);
    if (selectedId === id) setSelectedId(null);
  };
  const handleReorder = (id, dir) => {
    apply(
      (m) => ({ ...m, elements: reorderElement(m.elements, id, dir) }),
      true,
    );
  };
  // Nudge the selected element by a delta, reading the live model so held
  // arrow keys accumulate correctly regardless of render timing.
  const nudgeSelected = (dx, dy) => {
    if (!selectedId) return;
    apply((m) => ({
      ...m,
      elements: m.elements.map((e) =>
        e.id === selectedId ? { ...e, x: e.x + dx, y: e.y + dy } : e,
      ),
    }));
  };
  const patchBackground = (patch) =>
    apply((m) => ({ ...m, background: { ...m.background, ...patch } }));
  const patchFilter = (patch) =>
    apply((m) => ({
      ...m,
      filter: { ...DEFAULT_FILTER, ...(m.filter || {}), ...patch },
    }));
  const handleResizeCanvas = (size) => {
    apply((m) => ({ ...m, canvas: { w: size.w, h: size.h } }), true);
  };
  const handleApplyTemplate = (tpl) => {
    const built = tpl.build();
    apply(
      (m) => ({
        ...m,
        meta: { ...m.meta, name: tpl.name },
        canvas: built.canvas,
        background: built.background,
        filter: { ...DEFAULT_FILTER },
        elements: built.elements,
      }),
      true,
    );
    setSelectedId(null);
  };

  // ---- keyboard shortcuts ----
  // Keep latest state/handlers in a ref so the window listener below can stay
  // subscribed once instead of re-binding on every render.
  const kbRef = useRef(null);
  // Ref-only sync (no setState called here); runs every render by design.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    kbRef.current = {
      selectedId,
      handleRemove,
      handleDuplicate,
      nudgeSelected,
      setSelectedId,
      undo,
      redo,
    };
  });
  useEffect(() => {
    const onKey = (e) => {
      const s = kbRef.current;
      if (!s) return;
      const t = e.target;
      const typing =
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable);
      const mod = e.ctrlKey || e.metaKey;

      if (!typing && mod && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
        return;
      }
      if (!typing && mod && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        s.redo();
        return;
      }
      if (e.key === "Escape") {
        if (s.selectedId) s.setSelectedId(null);
        return;
      }
      if (typing || !s.selectedId) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        s.handleRemove(s.selectedId);
      } else if (mod && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        s.handleDuplicate(s.selectedId);
      } else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx =
          e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy =
          e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        if (dx || dy) s.nudgeSelected(dx, dy);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---- export ----
  const handleExport = async () => {
    setBusy(true);
    const suffix = exportScale > 1 ? `@${exportScale}x` : "";
    const name = `${imageSlug(model)}${suffix}.${imageExtension(exportFormat)}`;
    try {
      await downloadImage(model, name, {
        scale: exportScale,
        format: exportFormat,
      });
      toast.success(`Downloading ${name}`);
    } catch {
      toast.error("Couldn't export the image.");
    } finally {
      setBusy(false);
    }
  };
  const handleCopy = async () => {
    try {
      const ok = await copyImageToClipboard(model);
      if (ok) toast.success("Image copied to clipboard");
      else toast.error("Clipboard copy isn't supported here.");
    } catch {
      toast.error("Couldn't copy the image.");
    }
  };

  return (
    <div className="img-editor">
      <div className="img-toolbar">
        <div className="img-toolbar-name">
          <span className="img-toolbar-icon">
            <IconImage size={18} />
          </span>
          <Input
            size="sm"
            value={model.meta.name || ""}
            placeholder="Design name"
            aria-label="Design name"
            onChange={(e) =>
              setModel((m) => ({
                ...m,
                meta: { ...m.meta, name: e.target.value },
              }))
            }
          />
          <span className="img-toolbar-size">
            {model.canvas.w}×{model.canvas.h}
          </span>
        </div>
        <div className="img-toolbar-actions">
          <Button
            variant="light"
            size="sm"
            onClick={undo}
            disabled={!historyState.canUndo}
            aria-label="Undo">
            <IconUndo size={16} />
          </Button>
          <Button
            variant="light"
            size="sm"
            onClick={redo}
            disabled={!historyState.canRedo}
            aria-label="Redo">
            <IconRedo size={16} />
          </Button>
          <Button variant="light" size="sm" onClick={handleCopy}>
            <IconCopy size={16} /> Copy
          </Button>
          <select
            className="img-export-opt"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            aria-label="Export format">
            <option value="png">PNG</option>
            <option value="jpeg">JPG</option>
            <option value="webp">WebP</option>
          </select>
          <select
            className="img-export-opt"
            value={exportScale}
            onChange={(e) => setExportScale(Number(e.target.value))}
            aria-label="Export resolution">
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={3}>3×</option>
          </select>
          <Button
            variant="primary"
            size="sm"
            onClick={handleExport}
            disabled={busy}>
            <IconDownload size={16} /> Export
          </Button>
        </div>
      </div>

      <div className="img-body">
        <aside className="img-panel img-panel--left">
          <ImageElementsPanel
            model={model}
            onAdd={handleAdd}
            onApplyTemplate={handleApplyTemplate}
            onResizeCanvas={handleResizeCanvas}
          />
        </aside>

        <section
          className="img-canvas-wrap"
          ref={stageRef}
          aria-label="Design canvas">
          <ImageCanvas
            model={model}
            scale={scale}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={patchElement}
            onDuplicate={handleDuplicate}
            onRemove={handleRemove}
          />
          <div className="img-zoom">{Math.round(scale * 100)}%</div>
        </section>

        <aside className="img-panel img-panel--right">
          <ImagePropertiesPanel
            model={model}
            selectedId={selectedId}
            onSelect={setSelectedId}
            patchElement={patchElement}
            patchProps={patchProps}
            patchBackground={patchBackground}
            patchFilter={patchFilter}
            onReorder={handleReorder}
            onDuplicate={handleDuplicate}
            onRemove={handleRemove}
          />
        </aside>
      </div>
    </div>
  );
}
