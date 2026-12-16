import { Divider, Grid, GridItem, Input, Textarea } from "naytak-react-ui";
import { CharCount, ImageUpload, WzField } from "../ui.jsx";

export default function LandingHeroStep({ model, update, fieldErrors }) {
  const h = model.hero;
  const err = (path) => fieldErrors?.[path];
  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Hero</h3>
        <p className="wz-hint">The first thing visitors see when they land.</p>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <WzField error={err("hero.heading")}>
              <Input
                label="Headline"
                value={h.heading}
                onChange={(e) => update("hero.heading", e.target.value)}
                placeholder="Analytics that feel effortless"
              />
            </WzField>
            <CharCount
              value={h.heading}
              recommended={60}
              hint="punchy & clear"
            />
          </GridItem>
          <GridItem xs={12}>
            <Textarea
              label="Subheading"
              rows={3}
              value={h.subheading}
              onChange={(e) => update("hero.subheading", e.target.value)}
              placeholder="A short, punchy sentence that sells the benefit."
            />
            <CharCount
              value={h.subheading}
              recommended={140}
              hint="keep it skimmable"
            />
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Buttons</h3>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <Input
              label="Primary button label"
              value={h.primaryCta}
              onChange={(e) => update("hero.primaryCta", e.target.value)}
              placeholder="Start free"
            />
          </GridItem>
          <GridItem xs={12}>
            <WzField error={err("hero.primaryCtaUrl")}>
              <Input
                label="Primary button link"
                value={h.primaryCtaUrl}
                onChange={(e) => update("hero.primaryCtaUrl", e.target.value)}
                placeholder="https://…"
              />
            </WzField>
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Secondary button label"
              value={h.secondaryCta}
              onChange={(e) => update("hero.secondaryCta", e.target.value)}
              placeholder="Learn more"
            />
          </GridItem>
          <GridItem xs={12}>
            <WzField error={err("hero.secondaryCtaUrl")}>
              <Input
                label="Secondary button link"
                value={h.secondaryCtaUrl}
                onChange={(e) => update("hero.secondaryCtaUrl", e.target.value)}
                placeholder="https://…"
              />
            </WzField>
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Hero image</h3>
        <p className="wz-hint">
          Optional product screenshot or visual. Used prominently in the Split
          and Dark layouts, and as a supporting image in Centered. Embedded as a
          data URL, so no external files are needed.
        </p>
        <ImageUpload
          label="Product image"
          value={h.imageDataUrl}
          onChange={(v) => update("hero.imageDataUrl", v)}
        />
      </section>
    </div>
  );
}
