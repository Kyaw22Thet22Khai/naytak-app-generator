import {
  Button,
  Collapse,
  Divider,
  Grid,
  GridItem,
  Input,
  SegmentedControl,
  Select,
  Slider,
  Stack,
  Textarea,
  IconArrowDown,
  IconArrowUp,
  IconCopy,
  IconTrash,
} from "naytak-react-ui";
import { ColorControl, ImageUpload } from "./imageControls.jsx";
import { FONTS, COLOR_PRESETS, ACCENT_PRESETS } from "../data/design.js";
import { ICONS } from "../data/websiteDesign.js";
import { SHAPE_OPTIONS, shapeClipPath } from "./imageRender.js";

const WEIGHTS = ["400", "500", "600", "700", "800", "900"];

const FILTER_DEFAULTS = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  blur: 0,
  hue: 0,
};

function NumField({ label, value, onChange }) {
  return (
    <div className="ip-num">
      <span className="ip-label">{label}</span>
      <Input
        size="sm"
        type="number"
        value={Number(value || 0)}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </div>
  );
}

function FilterSlider({ label, value, min, max, suffix, onChange }) {
  return (
    <div className="ip-filter">
      <div className="ip-filter-head">
        <span className="ip-label">{label}</span>
        <span className="ip-filter-val">
          {value}
          {suffix}
        </span>
      </div>
      <Slider min={min} max={max} value={value} onChange={onChange} />
    </div>
  );
}

function ElementCommon({ e, patchElement }) {
  return (
    <>
      <Grid container spacing={2}>
        <GridItem xs={6}>
          <NumField
            label="X"
            value={e.x}
            onChange={(v) => patchElement(e.id, { x: v })}
          />
        </GridItem>
        <GridItem xs={6}>
          <NumField
            label="Y"
            value={e.y}
            onChange={(v) => patchElement(e.id, { y: v })}
          />
        </GridItem>
        <GridItem xs={6}>
          <NumField
            label="W"
            value={e.w}
            onChange={(v) => patchElement(e.id, { w: v })}
          />
        </GridItem>
        <GridItem xs={6}>
          <NumField
            label="H"
            value={e.h}
            onChange={(v) => patchElement(e.id, { h: v })}
          />
        </GridItem>
      </Grid>
      <div className="ip-slider-row">
        <span className="ip-label">Rotate</span>
        <Slider
          min={-180}
          max={180}
          value={e.rotate || 0}
          onChange={(v) => patchElement(e.id, { rotate: v })}
        />
      </div>
    </>
  );
}

function TextControls({ e, patchProps }) {
  const p = e.props || {};
  return (
    <>
      <Textarea
        label="Text"
        rows={3}
        value={p.text || ""}
        onChange={(ev) => patchProps(e.id, { text: ev.target.value })}
      />
      <Select
        label="Font"
        value={p.font || "Inter"}
        onChange={(ev) => patchProps(e.id, { font: ev.target.value })}
        options={FONTS.map((f) => ({ value: f.name, label: f.name }))}
      />
      <div className="ip-slider-row">
        <span className="ip-label">Size</span>
        <Slider
          min={12}
          max={200}
          value={p.fontSize || 40}
          onChange={(v) => patchProps(e.id, { fontSize: v })}
        />
      </div>
      <Select
        label="Weight"
        value={String(p.weight || 400)}
        onChange={(ev) => patchProps(e.id, { weight: ev.target.value })}
        options={WEIGHTS.map((w) => ({ value: w, label: w }))}
      />
      <ColorControl
        label="Color"
        presets={COLOR_PRESETS}
        value={p.color || "#0f172a"}
        onPick={(v) => patchProps(e.id, { color: v })}
      />
      <div className="ip-field">
        <span className="ip-label">Align</span>
        <SegmentedControl
          block
          size="sm"
          value={p.align || "left"}
          onChange={(v) => patchProps(e.id, { align: v })}
          options={[
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right" },
          ]}
        />
      </div>
      <div className="ip-slider-row">
        <span className="ip-label">Letter spacing</span>
        <Slider
          min={0}
          max={30}
          value={p.letterSpacing || 0}
          onChange={(v) => patchProps(e.id, { letterSpacing: v })}
        />
      </div>
      <ColorControl
        label="Background (optional)"
        presets={COLOR_PRESETS}
        value={p.bg || "#f97316"}
        onPick={(v) => patchProps(e.id, { bg: v })}
      />
      <div className="ip-slider-row">
        <span className="ip-label">Corner radius</span>
        <Slider
          min={0}
          max={200}
          value={p.radius ?? 0}
          onChange={(v) => patchProps(e.id, { radius: v })}
        />
      </div>
    </>
  );
}

function ShapeControls({ e, patchProps }) {
  const p = e.props || {};
  return (
    <>
      <div className="ip-field">
        <span className="ip-label">Shape</span>
        <div className="ip-shape-grid">
          {SHAPE_OPTIONS.map((s) => {
            const clip = shapeClipPath(s.id);
            const active = (p.shape || "rect") === s.id;
            return (
              <button
                key={s.id}
                type="button"
                className={`ip-shape-btn${active ? " active" : ""}`}
                title={s.label}
                aria-label={s.label}
                aria-pressed={active}
                onClick={() => patchProps(e.id, { shape: s.id })}>
                <span
                  className="ip-shape-glyph"
                  style={{
                    clipPath: clip || undefined,
                    borderRadius:
                      s.id === "circle" ? "50%" : s.id === "rect" ? "3px" : 0,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <ColorControl
        label="Fill"
        presets={COLOR_PRESETS}
        value={p.fill || "#f97316"}
        onPick={(v) => patchProps(e.id, { fill: v })}
      />
      {(p.shape || "rect") === "rect" && (
        <div className="ip-slider-row">
          <span className="ip-label">Corner radius</span>
          <Slider
            min={0}
            max={999}
            value={p.radius ?? 0}
            onChange={(v) => patchProps(e.id, { radius: v })}
          />
        </div>
      )}
    </>
  );
}

function IconControls({ e, patchProps }) {
  const p = e.props || {};
  return (
    <>
      <Select
        label="Icon"
        value={p.icon || "sparkles"}
        onChange={(ev) => patchProps(e.id, { icon: ev.target.value })}
        options={ICONS.map((i) => ({ value: i.id, label: i.label }))}
      />
      <ColorControl
        label="Color"
        presets={COLOR_PRESETS}
        value={p.color || "#f97316"}
        onPick={(v) => patchProps(e.id, { color: v })}
      />
      <ColorControl
        label="Background (optional)"
        presets={ACCENT_PRESETS}
        value={p.bg || "#f97316"}
        onPick={(v) => patchProps(e.id, { bg: v })}
      />
      <div className="ip-slider-row">
        <span className="ip-label">Corner radius</span>
        <Slider
          min={0}
          max={999}
          value={p.radius ?? 0}
          onChange={(v) => patchProps(e.id, { radius: v })}
        />
      </div>
    </>
  );
}

function PhotoControls({ e, patchProps }) {
  const p = e.props || {};
  const f = { ...FILTER_DEFAULTS, ...(p.filter || {}) };
  const patchFilter = (key, value) =>
    patchProps(e.id, { filter: { ...f, [key]: value } });
  return (
    <>
      <ImageUpload
        label="Photo"
        value={p.imageDataUrl || ""}
        onChange={(v) => patchProps(e.id, { imageDataUrl: v })}
      />
      <div className="ip-slider-row">
        <span className="ip-label">Corner radius</span>
        <Slider
          min={0}
          max={999}
          value={p.radius ?? 0}
          onChange={(v) => patchProps(e.id, { radius: v })}
        />
      </div>
      <div className="ip-slider-row">
        <span className="ip-label">Border width</span>
        <Slider
          min={0}
          max={40}
          value={p.borderWidth || 0}
          onChange={(v) => patchProps(e.id, { borderWidth: v })}
        />
      </div>
      {p.borderWidth ? (
        <ColorControl
          label="Border color"
          presets={COLOR_PRESETS}
          value={p.borderColor || "#ffffff"}
          onPick={(v) => patchProps(e.id, { borderColor: v })}
        />
      ) : null}
      <Divider />
      <div className="ip-filter-group">
        <FilterSlider
          label="Brightness"
          value={f.brightness}
          min={0}
          max={200}
          suffix="%"
          onChange={(v) => patchFilter("brightness", v)}
        />
        <FilterSlider
          label="Contrast"
          value={f.contrast}
          min={0}
          max={200}
          suffix="%"
          onChange={(v) => patchFilter("contrast", v)}
        />
        <FilterSlider
          label="Saturation"
          value={f.saturate}
          min={0}
          max={200}
          suffix="%"
          onChange={(v) => patchFilter("saturate", v)}
        />
        <FilterSlider
          label="Grayscale"
          value={f.grayscale}
          min={0}
          max={100}
          suffix="%"
          onChange={(v) => patchFilter("grayscale", v)}
        />
        <FilterSlider
          label="Sepia"
          value={f.sepia}
          min={0}
          max={100}
          suffix="%"
          onChange={(v) => patchFilter("sepia", v)}
        />
        <FilterSlider
          label="Hue"
          value={f.hue}
          min={-180}
          max={180}
          suffix="°"
          onChange={(v) => patchFilter("hue", v)}
        />
        <FilterSlider
          label="Blur"
          value={f.blur}
          min={0}
          max={20}
          suffix="px"
          onChange={(v) => patchFilter("blur", v)}
        />
      </div>
    </>
  );
}

function ElementPanel({
  e,
  patchElement,
  patchProps,
  onReorder,
  onDuplicate,
  onRemove,
}) {
  let controls = null;
  if (e.type === "text")
    controls = <TextControls e={e} patchProps={patchProps} />;
  else if (e.type === "shape")
    controls = <ShapeControls e={e} patchProps={patchProps} />;
  else if (e.type === "icon")
    controls = <IconControls e={e} patchProps={patchProps} />;
  else if (e.type === "photo")
    controls = <PhotoControls e={e} patchProps={patchProps} />;

  const typeLabel = {
    text: "Text",
    shape: "Shape",
    icon: "Icon",
    photo: "Photo",
  }[e.type];

  return (
    <section>
      <h3 className="ip-heading">
        {typeLabel} · {e.props?.text ? String(e.props.text).slice(0, 18) : ""}
      </h3>
      <Stack spacing={3}>
        <ElementCommon
          e={e}
          patchElement={patchElement}
          patchProps={patchProps}
        />
        {controls}
        <div className="ip-field">
          <span className="ip-label">Arrange</span>
          <div className="ip-el-actions">
            <Button
              size="sm"
              variant="light"
              onClick={() => onReorder?.(e.id, 1)}>
              <IconArrowUp size={15} /> Front
            </Button>
            <Button
              size="sm"
              variant="light"
              onClick={() => onReorder?.(e.id, -1)}>
              <IconArrowDown size={15} /> Back
            </Button>
            <Button
              size="sm"
              variant="light"
              onClick={() => onDuplicate?.(e.id)}>
              <IconCopy size={15} /> Duplicate
            </Button>
            <Button
              size="sm"
              variant="light"
              className="ip-btn-danger"
              onClick={() => onRemove?.(e.id)}>
              <IconTrash size={15} /> Delete
            </Button>
          </div>
        </div>
      </Stack>
    </section>
  );
}

export default function ImagePropertiesPanel({
  model,
  selectedId,
  onSelect,
  patchElement,
  patchProps,
  patchBackground,
  patchFilter,
  onReorder,
  onDuplicate,
  onRemove,
}) {
  const bg = model.background;
  const filter = { ...FILTER_DEFAULTS, ...(model.filter || {}) };
  const selected = model.elements.find((e) => e.id === selectedId) || null;
  const layers = [...model.elements].reverse();

  return (
    <div className="ip-panel">
      <div className="ip-scroll">
        <Collapse title="Design" defaultOpen>
          <div className="ip-section">
            <div className="ip-field">
              <span className="ip-label">Background</span>
              <SegmentedControl
                block
                size="sm"
                value={bg.type || "solid"}
                onChange={(v) => patchBackground({ type: v })}
                options={[
                  { value: "solid", label: "Solid" },
                  { value: "gradient", label: "Gradient" },
                  { value: "image", label: "Image" },
                ]}
              />
            </div>
            {bg.type === "solid" && (
              <ColorControl
                label="Color"
                presets={COLOR_PRESETS}
                value={bg.color || "#ffffff"}
                onPick={(v) => patchBackground({ color: v })}
              />
            )}
            {bg.type === "gradient" && (
              <>
                <ColorControl
                  label="Color 1"
                  presets={COLOR_PRESETS}
                  value={bg.color || "#f97316"}
                  onPick={(v) => patchBackground({ color: v })}
                />
                <ColorControl
                  label="Color 2"
                  presets={ACCENT_PRESETS}
                  value={bg.color2 || "#f43f5e"}
                  onPick={(v) => patchBackground({ color2: v })}
                />
                <div className="ip-slider-row">
                  <span className="ip-label">Angle</span>
                  <Slider
                    min={0}
                    max={360}
                    value={bg.angle ?? 135}
                    onChange={(v) => patchBackground({ angle: v })}
                  />
                </div>
              </>
            )}
            {bg.type === "image" && (
              <>
                <ImageUpload
                  label="Background image"
                  value={bg.imageDataUrl || ""}
                  onChange={(v) => patchBackground({ imageDataUrl: v })}
                />
                <ColorControl
                  label="Fallback color"
                  presets={COLOR_PRESETS}
                  value={bg.color || "#0f172a"}
                  onPick={(v) => patchBackground({ color: v })}
                />
              </>
            )}
          </div>
        </Collapse>

        <Divider />

        <Collapse title="Adjust">
          <div className="ip-section">
            <p className="ip-muted" style={{ marginBottom: 12 }}>
              Color adjustments applied to the whole image.
            </p>
            <div className="ip-filter-group">
              <FilterSlider
                label="Saturation"
                value={filter.saturate}
                min={0}
                max={200}
                suffix="%"
                onChange={(v) => patchFilter({ saturate: v })}
              />
              <FilterSlider
                label="Hue"
                value={filter.hue}
                min={-180}
                max={180}
                suffix="°"
                onChange={(v) => patchFilter({ hue: v })}
              />
              <FilterSlider
                label="Brightness"
                value={filter.brightness}
                min={0}
                max={200}
                suffix="%"
                onChange={(v) => patchFilter({ brightness: v })}
              />
              <FilterSlider
                label="Contrast"
                value={filter.contrast}
                min={0}
                max={200}
                suffix="%"
                onChange={(v) => patchFilter({ contrast: v })}
              />
              <FilterSlider
                label="Grayscale"
                value={filter.grayscale}
                min={0}
                max={100}
                suffix="%"
                onChange={(v) => patchFilter({ grayscale: v })}
              />
              <FilterSlider
                label="Sepia"
                value={filter.sepia}
                min={0}
                max={100}
                suffix="%"
                onChange={(v) => patchFilter({ sepia: v })}
              />
              <FilterSlider
                label="Blur"
                value={filter.blur}
                min={0}
                max={20}
                suffix="px"
                onChange={(v) => patchFilter({ blur: v })}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => patchFilter({ ...FILTER_DEFAULTS })}
              style={{ marginTop: 12 }}>
              Reset adjustments
            </Button>
          </div>
        </Collapse>

        <Divider />

        <Collapse title={`Layers (${model.elements.length})`}>
          <div className="ip-section">
            {model.elements.length === 0 ? (
              <p className="ip-muted">Add text, shapes, icons or a photo.</p>
            ) : (
              <div className="ip-layers">
                {layers.map((e) => (
                  <div
                    key={e.id}
                    className={`ip-layer${e.id === selectedId ? " selected" : ""}`}
                    onClick={() => onSelect(e.id)}>
                    <span className="ip-layer-name">
                      {typeGlyph(e.type)} {layerLabel(e)}
                    </span>
                    <span className="ip-layer-actions">
                      <button
                        type="button"
                        title="Move up"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onReorder(e.id, 1);
                        }}>
                        <IconArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onReorder(e.id, -1);
                        }}>
                        <IconArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        title="Duplicate"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onDuplicate(e.id);
                        }}>
                        <IconCopy size={13} />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        className="danger"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onRemove(e.id);
                        }}>
                        <IconTrash size={13} />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Collapse>

        <Divider />

        {selected ? (
          <ElementPanel
            e={selected}
            patchElement={patchElement}
            patchProps={patchProps}
            onReorder={onReorder}
            onDuplicate={onDuplicate}
            onRemove={onRemove}
          />
        ) : (
          <p className="ip-muted ip-hint">
            Select an element to edit its properties.
          </p>
        )}
      </div>
    </div>
  );
}

const typeGlyph = (t) =>
  ({ text: "T", shape: "▭", icon: "✦", photo: "🖼" })[t] || "•";
const layerLabel = (e) =>
  e.type === "text"
    ? (e.props?.text || "Text").slice(0, 20)
    : e.type === "shape"
      ? "Shape"
      : e.type === "icon"
        ? e.props?.icon || "Icon"
        : "Photo";
