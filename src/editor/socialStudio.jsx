import { useEffect, useRef, useState } from "react";
import {
  Button,
  Input,
  Textarea,
  SegmentedControl,
  toast,
  IconImage,
  IconUndo,
  IconRedo,
  IconDownload,
  IconCopy,
  IconShare2,
} from "naytak-react-ui";
import {
  createImageElement,
  DEFAULT_FILTER,
  updateElement,
  updateElementProps,
  addElement,
  removeElement,
  duplicateElement,
  reorderElement,
} from "../model/image.js";
import { platformById, platformGroups } from "../model/social.js";
import {
  platformDataUrl,
  downloadPlatform,
  fullCaption,
  copyCaption,
  sharePlatform,
} from "../generator/socialGenerator.js";
import ImageCanvas from "./imageCanvas.jsx";
import ImageElementsPanel from "./imageElementsPanel.jsx";
import ImagePropertiesPanel from "./imagePropertiesPanel.jsx";
import "./imageEditor.css";
import "./socialStudio.css";

const HISTORY_LIMIT = 120;

export default function SocialStudio({ model, setModel }) {
  const master = model.master;
  const [selectedId, setSelectedId] = useState(null);
  const [stageW, setStageW] = useState(0);
  const [tab, setTab] = useState("platforms"); // right panel: 'design' | 'platforms'
  const [historyState, setHistoryState] = useState({
    canUndo: false,
    canRedo: false,
  });
  const stageRef = useRef(null);

  // Undo / redo history over the MASTER design (coalesced while dragging/typing).
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const lastPushRef = useRef(0);
  const masterRef = useRef(master);
  const ownChangeRef = useRef(false);

  useEffect(() => {
    masterRef.current = model.master;
    if (ownChangeRef.current) ownChangeRef.current = false;
    else {
      pastRef.current = [];
      futureRef.current = [];
    }
  }, [model.master]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) =>
      setStageW(entries[0].contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale =
    stageW > 0
      ? Math.min(2.5, Math.max(0.1, (stageW - 48) / master.canvas.w))
      : 0.2;

  const pushHistory = (force) => {
    const now = Date.now();
    if (!force && now - lastPushRef.current < 600) return;
    lastPushRef.current = now;
    pastRef.current = [...pastRef.current, masterRef.current].slice(
      -HISTORY_LIMIT,
    );
    futureRef.current = [];
    setHistoryState({ canUndo: true, canRedo: false });
  };
  const apply = (mutator, force = false) => {
    pushHistory(force);
    ownChangeRef.current = true;
    setModel((m) => ({ ...m, master: mutator(m.master) }));
  };
  const undo = () => {
    const prev = pastRef.current[pastRef.current.length - 1];
    if (prev === undefined) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [...futureRef.current, masterRef.current].slice(
      -HISTORY_LIMIT,
    );
    ownChangeRef.current = true;
    setModel((m) => ({ ...m, master: prev }));
    setHistoryState({ canUndo: pastRef.current.length > 0, canRedo: true });
  };
  const redo = () => {
    const next = futureRef.current[futureRef.current.length - 1];
    if (next === undefined) return;
    futureRef.current = futureRef.current.slice(0, -1);
    pastRef.current = [...pastRef.current, masterRef.current].slice(
      -HISTORY_LIMIT,
    );
    ownChangeRef.current = true;
    setModel((m) => ({ ...m, master: next }));
    setHistoryState({ canUndo: true, canRedo: futureRef.current.length > 0 });
  };

  // ---- element ops (on master) ----
  const patchElement = (id, patch) =>
    apply((mm) => ({ ...mm, elements: updateElement(mm.elements, id, patch) }));
  const patchProps = (id, patch) =>
    apply((mm) => ({
      ...mm,
      elements: updateElementProps(mm.elements, id, patch),
    }));
  const handleAdd = (type, extraProps) => {
    const element = createImageElement(type, master.canvas);
    if (extraProps) element.props = { ...element.props, ...extraProps };
    apply((mm) => ({ ...mm, elements: addElement(mm.elements, element) }), true);
    setSelectedId(element.id);
    setTab("design");
  };
  const handleDuplicate = (id) => {
    const next = duplicateElement(master.elements, id);
    apply((mm) => ({ ...mm, elements: next }), true);
  };
  const handleRemove = (id) => {
    apply((mm) => ({ ...mm, elements: removeElement(mm.elements, id) }), true);
    if (selectedId === id) setSelectedId(null);
  };
  const handleReorder = (id, dir) =>
    apply((mm) => ({ ...mm, elements: reorderElement(mm.elements, id, dir) }), true);
  const nudgeSelected = (dx, dy) => {
    if (!selectedId) return;
    apply((mm) => ({
      ...mm,
      elements: mm.elements.map((e) =>
        e.id === selectedId ? { ...e, x: e.x + dx, y: e.y + dy } : e,
      ),
    }));
  };
  const patchBackground = (patch) =>
    apply((mm) => ({ ...mm, background: { ...mm.background, ...patch } }));
  const patchFilter = (patch) =>
    apply((mm) => ({
      ...mm,
      filter: { ...DEFAULT_FILTER, ...(mm.filter || {}), ...patch },
    }));
  const handleResizeCanvas = (size) =>
    apply((mm) => ({ ...mm, canvas: { w: size.w, h: size.h } }), true);
  const handleApplyTemplate = (tpl) => {
    const built = tpl.build();
    apply(
      (mm) => ({
        ...mm,
        meta: { ...mm.meta, name: tpl.name },
        canvas: built.canvas,
        background: built.background,
        filter: { ...DEFAULT_FILTER },
        elements: built.elements,
      }),
      true,
    );
    setSelectedId(null);
  };

  const selectEl = (id) => {
    setSelectedId(id);
    if (id) setTab("design");
  };

  // ---- keyboard shortcuts (mirror the image editor) ----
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

  // ---- studio-level setters ----
  const setCaption = (v) => setModel((m) => ({ ...m, caption: v }));
  const setHashtags = (v) => setModel((m) => ({ ...m, hashtags: v }));
  const setFit = (v) => setModel((m) => ({ ...m, fit: v }));
  const togglePlatform = (id) =>
    setModel((m) => ({
      ...m,
      platforms: m.platforms.includes(id)
        ? m.platforms.filter((x) => x !== id)
        : [...m.platforms, id],
    }));

  const caption = fullCaption(model.caption, model.hashtags);
  const selectedPlatforms = model.platforms.map(platformById).filter(Boolean);

  return (
    <div className="img-editor sps-editor">
      <div className="img-toolbar">
        <div className="img-toolbar-name">
          <span className="img-toolbar-icon">
            <IconImage size={18} />
          </span>
          <Input
            size="sm"
            value={master.meta.name || ""}
            placeholder="Post name"
            aria-label="Post name"
            onChange={(e) =>
              apply((mm) => ({
                ...mm,
                meta: { ...mm.meta, name: e.target.value },
              }))
            }
          />
          <span className="img-toolbar-size">
            {master.canvas.w}×{master.canvas.h}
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
          <div className="sps-fit">
            <span className="sps-fit-label">Fit</span>
            <SegmentedControl
              size="sm"
              value={model.fit}
              onChange={setFit}
              options={[
                { value: "cover", label: "Cover" },
                { value: "contain", label: "Contain" },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="img-body sps-body">
        <div className="img-panel img-panel--left">
          <ImageElementsPanel
            model={master}
            onAdd={handleAdd}
            onApplyTemplate={handleApplyTemplate}
            onResizeCanvas={handleResizeCanvas}
          />
        </div>

        <div className="img-canvas-wrap" ref={stageRef}>
          <ImageCanvas
            model={master}
            scale={scale}
            selectedId={selectedId}
            onSelect={selectEl}
            onChange={patchElement}
            onDuplicate={handleDuplicate}
            onRemove={handleRemove}
          />
        </div>

        <div className="img-panel img-panel--right sps-right">
          <div className="sps-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "design"}
              className={tab === "design" ? "active" : ""}
              onClick={() => setTab("design")}>
              Design
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "platforms"}
              className={tab === "platforms" ? "active" : ""}
              onClick={() => setTab("platforms")}>
              Platforms
            </button>
          </div>

          {tab === "design" ? (
            <ImagePropertiesPanel
              model={master}
              selectedId={selectedId}
              onSelect={selectEl}
              patchElement={patchElement}
              patchProps={patchProps}
              patchBackground={patchBackground}
              patchFilter={patchFilter}
              onReorder={handleReorder}
              onDuplicate={handleDuplicate}
              onRemove={handleRemove}
            />
          ) : (
            <div className="ip-scroll sps-scroll">
              <div className="sps-field">
                <span className="ip-label">Caption</span>
                <Textarea
                  rows={3}
                  value={model.caption}
                  placeholder="Write your caption…"
                  onChange={(e) => setCaption(e.target.value)}
                />
              </div>
              <div className="sps-field">
                <span className="ip-label">Hashtags</span>
                <Input
                  value={model.hashtags}
                  placeholder="#your #tags"
                  onChange={(e) => setHashtags(e.target.value)}
                />
              </div>

              <div className="sps-field">
                <span className="ip-label">Target platforms</span>
                {platformGroups().map((g) => (
                  <div key={g.platform} className="sps-group">
                    <div className="sps-group-head">
                      {g.emoji} {g.platform}
                    </div>
                    <div className="sps-chips">
                      {g.items.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`sps-chip${
                            model.platforms.includes(p.id) ? " active" : ""
                          }`}
                          onClick={() => togglePlatform(p.id)}>
                          {p.label}
                          <span className="sps-dim">
                            {p.w}×{p.h}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="sps-cards">
                {selectedPlatforms.length === 0 ? (
                  <div className="sps-empty">
                    Pick one or more platforms to preview and share.
                  </div>
                ) : (
                  selectedPlatforms.map((p) => (
                    <PlatformCard
                      key={p.id}
                      model={model}
                      platform={p}
                      caption={caption}
                    />
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** One platform's adapted preview + per-platform caption counter and actions. */
function PlatformCard({ model, platform, caption }) {
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const capLen = caption.length;
  const over = capLen > platform.captionMax;

  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const url = await platformDataUrl(model.master, platform, {
          fit: model.fit,
        });
        if (alive) setPreview(url);
      } catch {
        /* ignore render errors */
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [model.master, model.fit, platform]);

  const onCopy = async () => {
    const ok = await copyCaption(caption);
    if (ok) toast.success("Caption copied");
    else toast.error("Couldn't copy the caption.");
  };
  const onExport = async () => {
    setBusy(true);
    try {
      await downloadPlatform(model, platform, { fit: model.fit });
      toast.success(`Saved ${platform.platform} · ${platform.label}`);
    } catch {
      toast.error("Couldn't export the image.");
    } finally {
      setBusy(false);
    }
  };
  const onShare = async () => {
    setBusy(true);
    const res = await sharePlatform(model, platform, caption, {
      fit: model.fit,
    });
    setBusy(false);
    if (res === "shared" || res === "shared-text") toast.success("Shared");
    else if (res === "unsupported")
      toast.error("Sharing isn't supported here — use Save instead.");
    else if (res === "error") toast.error("Couldn't share.");
    // "cancelled" — no toast
  };

  return (
    <div className="sps-card">
      <div
        className="sps-card-media"
        style={{ aspectRatio: `${platform.w} / ${platform.h}` }}>
        {preview ? (
          <img src={preview} alt={`${platform.platform} ${platform.label}`} />
        ) : (
          <div className="sps-card-ph" />
        )}
      </div>
      <div className="sps-card-body">
        <div className="sps-card-title">
          {platform.emoji} {platform.platform} · {platform.label}
        </div>
        <div className="sps-card-sub">
          {platform.w}×{platform.h} ·{" "}
          <span className={over ? "sps-over" : ""}>
            {capLen}/{platform.captionMax}
          </span>
        </div>
        <div className="sps-card-actions">
          <Button size="sm" variant="light" onClick={onCopy}>
            <IconCopy size={14} /> Caption
          </Button>
          <Button size="sm" variant="light" onClick={onExport} disabled={busy}>
            <IconDownload size={14} /> Save
          </Button>
          <Button size="sm" variant="primary" onClick={onShare} disabled={busy}>
            <IconShare2 size={14} /> Share
          </Button>
        </div>
      </div>
    </div>
  );
}
