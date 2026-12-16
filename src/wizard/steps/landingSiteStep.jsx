import { Divider, Grid, GridItem, Input } from "naytak-react-ui";
import { CharCount, WzField } from "../ui.jsx";

export default function LandingSiteStep({ model, update, fieldErrors }) {
  const err = (path) => fieldErrors?.[path];
  return (
    <div className="wz-step">
      <section>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <WzField error={err("meta.siteName")}>
              <Input
                label="Site name"
                value={model.meta.siteName}
                onChange={(e) => update("meta.siteName", e.target.value)}
                placeholder="Pulse"
              />
            </WzField>
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Tagline"
              value={model.meta.tagline}
              onChange={(e) => update("meta.tagline", e.target.value)}
              placeholder="Know your product, instantly."
            />
            <CharCount
              value={model.meta.tagline}
              recommended={60}
              hint="one memorable line"
            />
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Bottom call-to-action band</h3>
        <p className="wz-hint">
          The bold closing section that nudges visitors to take action.
        </p>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <Input
              label="Heading"
              value={model.ctaBand.heading}
              onChange={(e) => update("ctaBand.heading", e.target.value)}
              placeholder="Ready to start?"
            />
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Subheading"
              value={model.ctaBand.subheading}
              onChange={(e) => update("ctaBand.subheading", e.target.value)}
              placeholder="One line about why they should act now."
            />
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Button label"
              value={model.ctaBand.button}
              onChange={(e) => update("ctaBand.button", e.target.value)}
              placeholder="Start your free trial"
            />
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Button link"
              value={model.ctaBand.buttonUrl}
              onChange={(e) => update("ctaBand.buttonUrl", e.target.value)}
              placeholder="https://…"
            />
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Footer</h3>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <Input
              label="Footer text"
              value={model.footer.text}
              onChange={(e) => update("footer.text", e.target.value)}
              placeholder="© 2026 Pulse"
            />
          </GridItem>
        </Grid>
      </section>
    </div>
  );
}
