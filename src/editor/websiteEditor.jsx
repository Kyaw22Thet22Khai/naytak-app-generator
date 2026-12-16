/**
 * Phase 3 — Canva-style website editor (workbench).
 * Left: elements/pages/templates · Center: freeform canvas · Right: props.
 */

import { useEffect, useRef, useState } from "react";
import {
  Button,
  SegmentedControl,
  Input,
  IconPlus,
  IconDownload,
  IconZoomIn,
  IconZoomOut,
  IconUndo,
  IconRedo,
  toast,
} from "naytak-react-ui";
import {
  CANVAS_W,
  DEFAULT_PAGE_H,
  uid,
  pageById,
  createElement,
  addElement,
  updateElement,
  updateElementProps,
  updatePage,
  removePage,
  reorderPage,
  duplicateElements,
  reorderElements,
  websiteSlug,
} from "../model/website.js";
import { updatePath } from "../model/portfolio.js";
import { downloadFilesAsZip } from "../generator/downloadZip.js";
import { generateWebsiteSite } from "../generator/websiteGenerator.js";
import Canvas from "./canvas.jsx";
import ElementsPanel from "./elementsPanel.jsx";
import PropertiesPanel from "./propertiesPanel.jsx";
import WebsitePreview from "../preview/websitePreview.jsx";
import "./websiteEditor.css";
import "../preview/websiteElements.css";

const DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "tablet", label: "Tablet" },
  { value: "mobile", label: "Mobile" },
];

const MODES = [
  { value: "edit", label: "Edit" },
  { value: "preview", label: "Preview" },
];

export default function WebsiteEditor({ model, setModel }) {
  const [mode, setMode] = useState("edit"); // 'edit' | 'preview'
  const [device, setDevice] = useState("desktop");
  const [zoom, setZoom] = useState(1);
  const [activePageId, setActivePageId] = useState(model.pages?.[0]?.id);
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [leftTab, setLeftTab] = useState("elements");
  const [historyState, setHistoryState] = useState({
    canUndo: false,
    canRedo: false,
  });

  const activePage = pageById(model, activePageId) || model.pages?.[0];
  const primaryId = selectedIds[selectedIds.length - 1];
  const selected =
    activePage?.elements?.find((e) => e.id === primaryId) || null;

  // ── Undo / redo ────────────────────────────────────────────
  const HISTORY_LIMIT = 60;
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const modelRef = useRef(model);
  const ownChangeRef = useRef(false);
  const lastPushRef = useRef(0);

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

  const pushHistory = (force) => {
    const now = Date.now();
    // Coalesce rapid updates (dragging, typing) into a single step.
    if (!force && now - lastPushRef.current < 600) return;
    lastPushRef.current = now;
    pastRef.current = [...pastRef.current, modelRef.current].slice(
      -HISTORY_LIMIT,
    );
    futureRef.current = [];
    setHistoryState({ canUndo: true, canRedo: false });
  };

  const apply = (updater, force = false) => {
    pushHistory(force);
    ownChangeRef.current = true;
    setModel(updater);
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

  const canUndo = historyState.canUndo;
  const canRedo = historyState.canRedo;

  // ── Selection (supports multi-select) ──────────────────────
  const handleSelect = (id, additive = false) => {
    if (id == null) {
      setSelectedIds([]);
      setEditingId(null);
      return;
    }
    if (additive) {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      );
    } else {
      setSelectedIds([id]);
    }
    setEditingId(null);
  };

  // ── Model mutations (undo-aware) ───────────────────────────
  const updateSite = (path, value) =>
    apply((m) => updatePath(m, path, value), false);

  // Apply a quick site theme: font + page/nav colors, and repaint every
  // page background to match — one undo step.
  const applyTheme = (theme) =>
    apply(
      (m) => ({
        ...m,
        design: {
          ...m.design,
          font: theme.font,
          pageBg: theme.pageBg,
          navBg: theme.navBg,
          navText: theme.navText,
        },
        pages: m.pages.map((p) => ({ ...p, bg: theme.pageBg })),
      }),
      true,
    );

  const updatePageSettings = (patch) =>
    apply((m) => updatePage(m, activePage.id, patch), false);

  const handleAddElement = (type) => {
    const element = createElement(type, CANVAS_W);
    apply((m) => addElement(m, activePage.id, element), true);
    setSelectedIds([element.id]);
    setEditingId(null);
  };

  const updateProps = (patch) => {
    if (!selectedIds.length) return;
    const ids = selectedIds;
    apply(
      (m) => ({
        ...m,
        pages: m.pages.map((p) =>
          p.id !== activePage.id
            ? p
            : {
                ...p,
                elements: p.elements.map((e) =>
                  ids.includes(e.id)
                    ? { ...e, props: { ...e.props, ...patch } }
                    : e,
                ),
              },
        ),
      }),
      false,
    );
  };

  const updateRect = (patch) => {
    if (!primaryId) return;
    apply((m) => updateElement(m, activePage.id, primaryId, patch), false);
  };

  const moveElements = (patches) => {
    apply(
      (m) => ({
        ...m,
        pages: m.pages.map((p) =>
          p.id !== activePage.id
            ? p
            : {
                ...p,
                elements: p.elements.map((e) =>
                  patches[e.id] ? { ...e, ...patches[e.id] } : e,
                ),
              },
        ),
      }),
      false,
    );
  };

  const resizeElement = (id, patch) =>
    apply((m) => updateElement(m, activePage.id, id, patch), false);

  // Nudge all selected elements, reading the live model so held arrow keys
  // accumulate correctly regardless of render timing.
  const nudgeSelected = (dx, dy) => {
    if (!selectedIds.length) return;
    apply((m) => ({
      ...m,
      pages: m.pages.map((p) =>
        p.id !== activePage.id
          ? p
          : {
              ...p,
              elements: p.elements.map((e) =>
                selectedIds.includes(e.id)
                  ? { ...e, x: e.x + dx, y: e.y + dy }
                  : e,
              ),
            },
      ),
    }));
  };

  const duplicateSelected = () => {
    if (!selectedIds.length) return;
    const { model: next, newIds } = duplicateElements(
      model,
      activePage.id,
      selectedIds,
    );
    apply(() => next, true);
    setSelectedIds(newIds);
    setEditingId(null);
  };

  const deleteSelected = () => {
    if (!selectedIds.length) return;
    const ids = selectedIds;
    apply(
      (m) => ({
        ...m,
        pages: m.pages.map((p) =>
          p.id !== activePage.id
            ? p
            : { ...p, elements: p.elements.filter((e) => !ids.includes(e.id)) },
        ),
      }),
      true,
    );
    setSelectedIds([]);
    setEditingId(null);
  };

  const reorder = (toFront) => {
    if (!selectedIds.length) return;
    apply((m) => reorderElements(m, activePage.id, selectedIds, toFront), true);
  };

  // ---- keyboard shortcuts ----
  // Keep latest state/handlers in a ref so the window listener below can stay
  // subscribed once instead of re-binding on every render.
  const kbRef = useRef(null);
  // Ref-only sync (no setState called here); runs every render by design.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    kbRef.current = {
      selectedIds,
      editingId,
      deleteSelected,
      duplicateSelected,
      nudgeSelected,
      setSelectedIds,
      setEditingId,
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
        if (s.selectedIds.length) s.setSelectedIds([]);
        s.setEditingId(null);
        return;
      }
      if (typing || s.editingId || !s.selectedIds.length) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        s.deleteSelected();
      } else if (mod && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        s.duplicateSelected();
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

  const handleAddPage = () => {
    const page = {
      id: uid("pg"),
      name: `Page ${model.pages.length + 1}`,
      height: DEFAULT_PAGE_H,
      bg: model.design?.pageBg || "#ffffff",
      elements: [],
    };
    apply((m) => ({ ...m, pages: [...m.pages, page] }), true);
    setActivePageId(page.id);
    setSelectedIds([]);
    setEditingId(null);
  };

  const handleRemovePage = (id) => {
    const remaining = model.pages.filter((p) => p.id !== id);
    apply((m) => removePage(m, id), true);
    if (id === activePageId) {
      setActivePageId(remaining[0]?.id || activePageId);
      setSelectedIds([]);
      setEditingId(null);
    }
  };

  const renamePage = (id, name) =>
    apply((m) => updatePage(m, id, { name }), false);

  const handleMovePage = (pageId, toIndex) =>
    apply((m) => reorderPage(m, pageId, toIndex), true);

  const selectPage = (id) => {
    setActivePageId(id);
    setSelectedIds([]);
    setEditingId(null);
  };

  const applyTemplate = (t) => {
    apply(
      (m) =>
        updatePage(m, activePage.id, {
          bg: t.bg,
          height: t.height,
          elements: t.build(),
        }),
      true,
    );
    setSelectedIds([]);
    setEditingId(null);
  };

  /** Canva-style: add the template as a brand-new page and switch to it. */
  const handleAddTemplatePage = (t) => {
    const page = {
      id: uid("pg"),
      name: t.name,
      height: t.height,
      bg: t.bg,
      elements: t.build(),
    };
    apply((m) => ({ ...m, pages: [...m.pages, page] }), true);
    setActivePageId(page.id);
    setSelectedIds([]);
    setEditingId(null);
  };

  const startEdit = (id) => {
    setSelectedIds([id]);
    setEditingId(id);
  };

  const editText = (id, text) =>
    apply((m) => updateElementProps(m, activePage.id, id, { text }), false);

  const endEdit = () => setEditingId(null);

  const download = () => {
    const files = generateWebsiteSite(model);
    const slug = websiteSlug(model);
    downloadFilesAsZip(files, `${slug}.zip`);
    toast.success(`Your website is downloading — ${slug}.zip`);
  };

  // Keyboard: Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y) undo/redo,
  // Delete removes the selection, Escape clears it.
  useEffect(() => {
    const onKey = (e) => {
      if (mode !== "edit") return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod) {
        const k = e.key.toLowerCase();
        if (k === "z") {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
          return;
        }
        if (k === "y") {
          e.preventDefault();
          redo();
          return;
        }
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedIds.length) {
          e.preventDefault();
          deleteSelected();
        }
      } else if (e.key === "Escape") {
        setEditingId(null);
        setSelectedIds([]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="ws-editor">
      <div className="ws-toolbar">
        <SegmentedControl
          size="sm"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {mode === "edit" && (
          <div className="ws-toolbar-title">
            <span className="ws-toolbar-title-label">Site</span>
            <Input
              size="sm"
              value={model.meta?.title || ""}
              onChange={(e) => updateSite("meta.title", e.target.value)}
              aria-label="Site title"
            />
          </div>
        )}
        <div className="ws-toolbar-spacer" />
        {mode === "edit" ? (
          <>
            <div className="ws-toolbar-undo">
              <Button
                size="sm"
                variant="ghost"
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
                disabled={!canUndo}
                onClick={undo}>
                <IconUndo size={16} />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Redo"
                title="Redo (Ctrl+Shift+Z)"
                disabled={!canRedo}
                onClick={redo}>
                <IconRedo size={16} />
              </Button>
            </div>
            <div className="ws-toolbar-zoom">
              <Button
                size="sm"
                variant="ghost"
                aria-label="Zoom out"
                onClick={() =>
                  setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))
                }>
                <IconZoomOut size={16} />
              </Button>
              <span>{Math.round(zoom * 100)}%</span>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Zoom in"
                onClick={() =>
                  setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))
                }>
                <IconZoomIn size={16} />
              </Button>
            </div>
            <Button size="sm" variant="primary" onClick={download}>
              <IconDownload size={16} /> Download ZIP
            </Button>
          </>
        ) : (
          <SegmentedControl
            size="sm"
            options={DEVICES}
            value={device}
            onChange={setDevice}
          />
        )}
      </div>

      <div className="ws-body">
        <aside className="ws-left">
          <ElementsPanel
            model={model}
            activePageId={activePage.id}
            leftTab={leftTab}
            onTab={setLeftTab}
            onAddElement={handleAddElement}
            onSelectPage={selectPage}
            onAddPage={handleAddPage}
            onRemovePage={handleRemovePage}
            onRenamePage={renamePage}
            onMovePage={handleMovePage}
            onApplyTemplate={applyTemplate}
            onAddTemplatePage={handleAddTemplatePage}
          />
        </aside>

        <section className="ws-center">
          <div className="ws-center-head">
            <span className="ws-page-crumb">{activePage.name}</span>
            <span className="ws-page-meta">
              {activePage.elements.length} element
              {activePage.elements.length === 1 ? "" : "s"} · {CANVAS_W}×
              {activePage.height}
            </span>
            <div className="ws-center-head-spacer" />
            {mode === "edit" && (
              <Button size="sm" variant="light" onClick={handleAddPage}>
                <IconPlus size={15} /> Page
              </Button>
            )}
          </div>

          {mode === "edit" ? (
            <div className="ws-stage">
              <div
                className="ws-canvas-wrap"
                style={{
                  width: CANVAS_W * zoom,
                  height: activePage.height * zoom,
                }}>
                <Canvas
                  page={activePage}
                  zoom={zoom}
                  selectedIds={selectedIds}
                  editingId={editingId}
                  overlay={
                    activePage.elements.length === 0 ? (
                      <div className="ws-empty">
                        <div className="ws-empty-emoji">🖱️</div>
                        <p>
                          This page is empty — add an element from the left
                          panel, or start from a template.
                        </p>
                      </div>
                    ) : null
                  }
                  onSelect={handleSelect}
                  onMoveElements={moveElements}
                  onResizeElement={resizeElement}
                  onStartEdit={startEdit}
                  onEditText={editText}
                  onEndEdit={endEdit}
                />
              </div>
            </div>
          ) : (
            <div className="ws-preview-zone">
              <div className={`ws-preview-frame stage-${device}`}>
                <WebsitePreview model={model} />
              </div>
            </div>
          )}
        </section>

        <aside className="ws-right">
          <div className="ws-right-head">
            {selected ? (
              <span>
                {selectedIds.length > 1
                  ? `${selectedIds.length} elements selected`
                  : `Element · ${selected.type}`}
              </span>
            ) : (
              <span>Page &amp; site</span>
            )}
          </div>
          <PropertiesPanel
            model={model}
            activePage={activePage}
            selected={selected}
            selectedIds={selectedIds}
            updateProps={updateProps}
            updateRect={updateRect}
            updatePage={updatePageSettings}
            updateSite={updateSite}
            applyTheme={applyTheme}
            duplicateSelected={duplicateSelected}
            deleteSelected={deleteSelected}
            reorder={reorder}
          />
        </aside>
      </div>
    </div>
  );
}
