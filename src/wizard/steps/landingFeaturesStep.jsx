import {
  Button,
  Collapse,
  Grid,
  GridItem,
  Input,
  Select,
  Stack,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import { RemoveButton, WzField } from "../ui.jsx";
import { ICONS } from "../../data/websiteDesign.js";

const emptyFeature = () => ({
  icon: "sparkles",
  title: "",
  description: "",
});

export default function LandingFeaturesStep({ model, update, fieldErrors }) {
  const items = model.features;
  const err = (path) => fieldErrors?.[path];

  const add = () => update("features", [...items, emptyFeature()]);
  const patch = (i, p) =>
    update(
      "features",
      items.map((f, idx) => (idx === i ? { ...f, ...p } : f)),
    );
  const remove = (i) =>
    update(
      "features",
      items.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Features</h3>
        <p className="wz-hint">
          The key benefits shown as icon cards under the hero.
        </p>
        <Stack spacing={2}>
          {items.map((f, i) => (
            <Collapse
              key={i}
              title={f.title || `Feature ${i + 1}`}
              defaultOpen={i === 0}>
              <div className="collapse-body">
                <Grid container spacing={2}>
                  <GridItem xs={12}>
                    <WzField error={err(`features.${i}.title`)}>
                      <Input
                        label="Title"
                        value={f.title}
                        onChange={(e) => patch(i, { title: e.target.value })}
                        placeholder="Instant dashboards"
                      />
                    </WzField>
                  </GridItem>
                  <GridItem xs={12}>
                    <WzField error={err(`features.${i}.description`)}>
                      <Textarea
                        label="Description"
                        rows={3}
                        value={f.description}
                        onChange={(e) =>
                          patch(i, { description: e.target.value })
                        }
                        placeholder="What does this benefit do for your users?"
                      />
                    </WzField>
                  </GridItem>
                  <GridItem xs={12}>
                    <Select
                      label="Icon"
                      value={f.icon}
                      onChange={(e) => patch(i, { icon: e.target.value })}>
                      {ICONS.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.label}
                        </option>
                      ))}
                    </Select>
                  </GridItem>
                </Grid>
                <div className="item-actions">
                  <RemoveButton
                    onClick={() => remove(i)}
                    label="Remove feature"
                  />
                </div>
              </div>
            </Collapse>
          ))}
        </Stack>
        <Button variant="secondary" onClick={add} style={{ marginTop: 12 }}>
          <IconPlus size={16} /> Add feature
        </Button>
      </section>
    </div>
  );
}
