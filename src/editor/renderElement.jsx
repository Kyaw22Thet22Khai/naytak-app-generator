/**
 * Shared renderer for a website element's inner content.
 * Used by the editor canvas AND the live preview so they stay in sync.
 * (The static HTML generator mirrors these styles in websiteGenerator.js.)
 */

import { ICONS } from "../data/websiteDesign.js";
import { videoEmbedUrl } from "./elementData.js";

/** Inner content of an element box (no position/size). */
export default function ElementContent({ el }) {
  const p = el.props || {};
  switch (el.type) {
    case "heading":
      return (
        <h2
          className="we-heading"
          style={{
            fontSize: p.fontSize || 56,
            fontWeight: p.weight || "800",
            fontStyle: p.italic ? "italic" : "normal",
            color: p.color || "#0f172a",
            textAlign: p.align || "left",
          }}>
          {p.text || "Heading"}
        </h2>
      );
    case "text":
      return (
        <p
          className="we-text"
          style={{
            fontSize: p.fontSize || 20,
            fontWeight: p.weight || "400",
            fontStyle: p.italic ? "italic" : "normal",
            color: p.color || "#475569",
            textAlign: p.align || "left",
          }}>
          {p.text || "Text"}
        </p>
      );
    case "button": {
      const Tag = p.href ? "a" : "span";
      return (
        <Tag
          className="we-button"
          href={p.href}
          target={p.href ? "_blank" : undefined}
          rel={p.href ? "noopener" : undefined}
          style={{
            background: p.bg || "#2563eb",
            color: p.color || "#ffffff",
            borderRadius: p.radius ?? 999,
            border: `${p.border || 0}px solid ${p.borderColor || "transparent"}`,
            fontSize: p.fontSize || 18,
            fontWeight: p.weight || "700",
            fontStyle: p.italic ? "italic" : "normal",
            textAlign: "center",
          }}>
          {p.text || "Button"}
        </Tag>
      );
    }
    case "image":
      if (p.src) {
        return (
          <img
            className="we-image"
            src={p.src}
            alt={p.alt || ""}
            style={{ borderRadius: p.radius || 0 }}
            draggable={false}
          />
        );
      }
      return (
        <div
          className="we-image we-image-empty"
          style={{ borderRadius: p.radius || 0 }}>
          <span>Image</span>
        </div>
      );
    case "shape":
      return (
        <div
          className="we-shape"
          style={{
            background: p.bg || "#2563eb",
            borderRadius: p.radius || 0,
            border: `${p.border || 0}px solid ${p.borderColor || "transparent"}`,
          }}
        />
      );
    case "divider":
      return (
        <div
          className="we-divider"
          style={{
            background: p.bg || "#e2e8f0",
            height: p.thickness || 2,
            borderRadius: (p.thickness || 2) / 2,
          }}
        />
      );
    case "icon": {
      const icon = ICONS.find((i) => i.id === p.icon) || ICONS[0];
      return (
        <div
          className="we-icon"
          style={{
            background: p.bg || "transparent",
            borderRadius: p.radius || 0,
            border: `${p.border || 0}px solid ${p.borderColor || "transparent"}`,
          }}>
          <svg
            viewBox="0 0 24 24"
            fill={p.color || "#2563eb"}
            aria-hidden="true">
            {icon.paths.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </div>
      );
    }
    case "list": {
      const items = (
        p.items && p.items.length ? p.items : ["Item one", "Item two"]
      ).filter(Boolean);
      return (
        <ul
          className="we-list"
          style={{
            fontSize: p.fontSize || 18,
            color: p.color || "#334155",
            gap: p.gap || 14,
          }}>
          {items.map((item, i) => (
            <li key={i}>
              <span
                className="we-list-marker"
                style={{ background: p.markerColor || "#2563eb" }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    }
    case "video": {
      const embed = videoEmbedUrl(p.src);
      if (embed) {
        return (
          <iframe
            className="we-video"
            src={embed}
            title={p.alt || "Video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ borderRadius: p.radius || 0 }}
          />
        );
      }
      if (p.src) {
        return (
          <video
            className="we-video"
            src={p.src}
            controls
            style={{ borderRadius: p.radius || 0 }}
          />
        );
      }
      return (
        <div
          className="we-image we-image-empty"
          style={{ borderRadius: p.radius || 0 }}>
          <span>Video</span>
        </div>
      );
    }
    default:
      return null;
  }
}
