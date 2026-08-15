import { TEMPLATES, THEMES } from "../../data/design.js";

const layoutLabel = (id) => TEMPLATES.find((t) => t.id === id)?.label || id;

/** Apply a theme: pre-fills template, mode, palette, and font. */
function applyTheme(update, theme) {
  update("design.themeId", theme.id);
  update("design.template", theme.template);
  update("design.theme", theme.mode);
  update("design.primary", theme.primary);
  update("design.accent", theme.accent);
  update("design.font", theme.font);
}

function ThemeCard({ theme, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`theme-card${selected ? " selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}>
      <span
        className="theme-swatch"
        style={{
          background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.accent} 100%)`,
        }}
        aria-hidden="true"
      />
      <span className="theme-info">
        <span className="theme-name">{theme.name}</span>
        <span className="theme-tag">
          {layoutLabel(theme.template)} ·{" "}
          {theme.mode === "dark" ? "Dark" : "Light"}
        </span>
      </span>
    </button>
  );
}

function ThemePicker({ value, onChange }) {
  return (
    <div className="themes">
      {TEMPLATES.map((tpl) => {
        const group = THEMES.filter((t) => t.template === tpl.id);
        if (!group.length) return null;
        return (
          <div className="theme-group" key={tpl.id}>
            <h4 className="theme-group-title">{tpl.label}</h4>
            <div className="theme-grid">
              {group.map((t) => (
                <ThemeCard
                  key={t.id}
                  theme={t}
                  selected={value === t.id}
                  onSelect={() => onChange(t)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Theme step — pick a visual theme (pre-fills colors + font). */
export default function ThemeStep({ model, update }) {
  const d = model.design;
  const byExact = THEMES.find(
    (t) =>
      t.template === d.template &&
      t.mode === d.theme &&
      t.primary === d.primary &&
      t.accent === d.accent &&
      t.font === d.font,
  );
  const selectedId =
    d.themeId && THEMES.some((t) => t.id === d.themeId)
      ? d.themeId
      : byExact
        ? byExact.id
        : null;
  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Themes</h3>
        <p className="wz-hint">
          Pick a visual theme. Each one pre-sets the layout, colors, and font —
          tweak them anytime in the Color tab.
        </p>
        <ThemePicker
          value={selectedId}
          onChange={(theme) => applyTheme(update, theme)}
        />
      </section>
    </div>
  );
}
