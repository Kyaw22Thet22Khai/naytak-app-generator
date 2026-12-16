import { Divider, Grid, GridItem, Input, Switch } from "naytak-react-ui";
import { CharCount, WzField } from "../ui.jsx";

export default function DocsSiteStep({ model, update, fieldErrors }) {
  const err = (path) => fieldErrors?.[path];
  return (
    <div className="wz-step">
      <section>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <WzField error={err("meta.title")}>
              <Input
                label="Title"
                value={model.meta.title}
                onChange={(e) => update("meta.title", e.target.value)}
                placeholder="Nimbus Docs"
              />
            </WzField>
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Tagline"
              value={model.meta.tagline}
              onChange={(e) => update("meta.tagline", e.target.value)}
              placeholder="Everything you need to build with Nimbus."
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
        <h3 className="wz-heading">Features</h3>
        <p className="wz-hint">
          Toggle the helper features your readers will see.
        </p>
        <Grid container spacing={2}>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Search"
              checked={model.search.enabled}
              onChange={(e) => update("search.enabled", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Table of contents"
              checked={model.toc.enabled}
              onChange={(e) => update("toc.enabled", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Prev / Next"
              checked={model.prevNext.enabled}
              onChange={(e) => update("prevNext.enabled", e.target.checked)}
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
              placeholder="© 2026 Nimbus Docs"
            />
          </GridItem>
        </Grid>
      </section>
    </div>
  );
}
