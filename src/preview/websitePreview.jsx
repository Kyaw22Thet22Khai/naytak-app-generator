/**
 * Live website preview: nav + each page rendered as a scaled artboard.
 * Mirrors what the static generator emits (websiteGenerator.js).
 */

import { useLayoutEffect, useRef, useState } from "react";
import { CANVAS_W } from "../model/website.js";
import { elementStyle } from "../editor/elementData.js";
import ElementContent from "../editor/renderElement.jsx";
import "./websiteElements.css";

/** Renders one page at CANVAS_W and scales it to fit the container. */
function ScaledPage({ page }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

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
      className="ws-page-wrap"
      style={{ height: Math.round(page.height * scale) }}>
      <div
        className="ws-page"
        style={{
          width: CANVAS_W,
          height: page.height,
          background: page.bg || "#ffffff",
          transform: `scale(${scale})`,
        }}>
        {page.elements.map((el) => (
          <div key={el.id} className="ws-element" style={elementStyle(el)}>
            <ElementContent el={el} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WebsitePreview({ model }) {
  const pages = model.pages || [];
  const font = model.design?.font || "Inter";
  const navBg = model.design?.navBg || "#ffffff";
  const navText = model.design?.navText || "#0f172a";

  return (
    <div
      id="top"
      className="ws-site ws-preview"
      style={{
        "--ws-font": `'${font}', sans-serif`,
        "--ws-nav-bg": navBg,
        "--ws-nav-text": navText,
      }}>
      <nav className="ws-nav">
        <a className="ws-brand" href="#top">
          {model.meta?.title || "Website"}
        </a>
        <div className="ws-nav-links">
          {pages.map((p) => (
            <a key={p.id} href={`#page-${p.id}`}>
              {p.name}
            </a>
          ))}
        </div>
      </nav>
      {pages.map((p) => (
        <div key={p.id} id={`page-${p.id}`}>
          <ScaledPage page={p} />
        </div>
      ))}
    </div>
  );
}
