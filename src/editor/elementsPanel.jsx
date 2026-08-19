/**
 * Left panel: add-elements palette, page list, and starter templates.
 */

import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  SegmentedControl,
  IconPlus,
  IconTrash,
  Input,
} from "naytak-react-ui";
import { CANVAS_W } from "../model/website.js";
import { ELEMENT_PALETTE, WEBSITE_TEMPLATES } from "../data/websiteDesign.js";
import { elementStyle } from "./elementData.js";
import ElementContent from "./renderElement.jsx";
import "../preview/websiteElements.css";

/** Mini live preview of a template's page layout (scaled to the card). */
function TemplateThumb({ template }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);
  const elements = useMemo(() => template.build(), [template]);
  const H = template.height || 900;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / CANVAS_W));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="ws-template-thumb"
      style={{ height: Math.round(H * scale) }}>
      <div
        className="ws-template-thumb-art"
        style={{
          width: CANVAS_W,
          height: H,
          background: template.bg || "#ffffff",
          transform: `scale(${scale})`,
        }}>
        {elements.map((e) => (
          <div key={e.id} className="ws-element" style={elementStyle(e)}>
            <ElementContent el={e} />
          </div>
        ))}
      </div>
    </div>
  );
}

const TABS = [
  { value: "elements", label: "Elements" },
  { value: "pages", label: "Pages" },
];

export default function ElementsPanel({
  model,
  activePageId,
  leftTab,
  onTab,
  onAddElement,
  onSelectPage,
  onAddPage,
  onRemovePage,
  onRenamePage,
  onMovePage,
  onApplyTemplate,
  onAddTemplatePage,
}) {
  const listRef = useRef(null);
  const [dragId, setDragId] = useState(null);
  const [dropIndex, setDropIndex] = useState(null);

  /** Insertion index under the pointer (0 = before first, N = after last). */
  const computeDropIndex = (clientY) => {
    const items = listRef.current
      ? [...listRef.current.querySelectorAll(".ws-page-item")]
      : [];
    for (let i = 0; i < items.length; i += 1) {
      const r = items[i].getBoundingClientRect();
      if (clientY < r.top + r.height / 2) return i;
      if (clientY < r.bottom) return i + 1;
    }
    return items.length;
  };

  const handleDragOver = (e) => {
    if (dragId == null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropIndex(computeDropIndex(e.clientY));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (dragId != null && dropIndex != null) {
      onMovePage(dragId, dropIndex);
    }
    setDragId(null);
    setDropIndex(null);
  };

  const endDrag = () => {
    setDragId(null);
    setDropIndex(null);
  };

  return (
    <>
      <div className="ws-left-tabs">
        <SegmentedControl
          size="sm"
          block
          options={TABS}
          value={leftTab}
          onChange={onTab}
        />
      </div>
      <div className="ws-panel-scroll">
        {leftTab === "elements" ? (
          <>
            <div className="ws-panel-title">Add elements</div>
            <div className="ws-elements-grid">
              {ELEMENT_PALETTE.map((e) => (
                <button
                  key={e.type}
                  type="button"
                  className="ws-element-btn"
                  title={e.hint}
                  onClick={() => onAddElement(e.type)}>
                  <span className="ws-element-glyph">{e.glyph}</span>
                  <span className="ws-element-btn-label">{e.label}</span>
                </button>
              ))}
            </div>

            <div className="ws-panel-title">Page templates</div>
            <div className="ws-template-grid">
              {WEBSITE_TEMPLATES.map((t) => (
                <div key={t.id} className="ws-template-card">
                  <TemplateThumb template={t} />
                  <div className="ws-template-body">
                    <span className="ws-template-name">{t.name}</span>
                    <span className="ws-template-hint">{t.hint}</span>
                    <div className="ws-template-actions">
                      <button
                        type="button"
                        className="ws-template-add"
                        onClick={() => onAddTemplatePage(t)}>
                        + Add page
                      </button>
                      <button
                        type="button"
                        className="ws-template-use"
                        title="Replace the current page with this layout"
                        onClick={() => onApplyTemplate(t)}>
                        Use here
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="ws-panel-title">Pages</div>
            <div
              ref={listRef}
              className="ws-pages-list"
              onDragOver={handleDragOver}
              onDrop={handleDrop}>
              {model.pages.map((p, i) => (
                <Fragment key={p.id}>
                  {dragId != null && dropIndex === i && (
                    <div className="ws-drop-line" aria-hidden="true" />
                  )}
                  <div
                    className={`ws-page-item${
                      p.id === activePageId ? " active" : ""
                    }${dragId === p.id ? " dragging" : ""}`}
                    draggable
                    onDragStart={(e) => {
                      const fromField =
                        e.target !== e.currentTarget &&
                        e.target.closest("input, button, select, textarea");
                      if (fromField) {
                        e.preventDefault();
                        return;
                      }
                      setDragId(p.id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", p.id);
                    }}
                    onDragEnd={endDrag}
                    onClick={() => onSelectPage(p.id)}>
                    <span className="ws-page-grip" aria-hidden="true">
                      ⠿
                    </span>
                    <Input
                      size="sm"
                      value={p.name}
                      aria-label="Page name"
                      onFocus={() => onSelectPage(p.id)}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onRenamePage(p.id, e.target.value)}
                    />
                    <span className="ws-page-count">{p.elements.length}</span>
                    {model.pages.length > 1 && (
                      <Button
                        size="sm"
                        variant="light"
                        aria-label="Delete page"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePage(p.id);
                        }}>
                        <IconTrash size={14} />
                      </Button>
                    )}
                  </div>
                </Fragment>
              ))}
              {dragId != null && dropIndex === model.pages.length && (
                <div className="ws-drop-line" aria-hidden="true" />
              )}
            </div>
            <Button
              size="sm"
              variant="secondary"
              block
              onClick={onAddPage}
              style={{ marginTop: 10 }}>
              <IconPlus size={16} /> Add page
            </Button>
          </>
        )}
      </div>
    </>
  );
}
