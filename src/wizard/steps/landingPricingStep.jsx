import {
  Button,
  Collapse,
  Divider,
  Grid,
  GridItem,
  Input,
  Stack,
  Switch,
  IconPlus,
} from "naytak-react-ui";
import { RemoveButton, TagAdder, TagList, WzField } from "../ui.jsx";

const emptyPlan = () => ({
  name: "",
  price: "",
  period: "/mo",
  features: [],
  highlighted: false,
  cta: "Choose plan",
});

export default function LandingPricingStep({ model, update, fieldErrors }) {
  const plans = model.pricing.plans;
  const err = (path) => fieldErrors?.[path];

  const add = () => update("pricing.plans", [...plans, emptyPlan()]);
  const patch = (i, p) =>
    update(
      "pricing.plans",
      plans.map((pl, idx) => (idx === i ? { ...pl, ...p } : pl)),
    );
  const remove = (i) =>
    update(
      "pricing.plans",
      plans.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Pricing heading</h3>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <Input
              label="Heading"
              value={model.pricing.heading}
              onChange={(e) => update("pricing.heading", e.target.value)}
              placeholder="Simple pricing that scales with you"
            />
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Plans</h3>
        <p className="wz-hint">
          Each plan becomes a card. Toggle &ldquo;highlight&rdquo; on the plan
          you want to stand out.
        </p>
        <Stack spacing={2}>
          {plans.map((pl, i) => (
            <Collapse
              key={i}
              title={`${pl.name || `Plan ${i + 1}`}${
                pl.highlighted ? " · Featured" : ""
              }`}
              defaultOpen={i === 0}>
              <div className="collapse-body">
                <Grid container spacing={2}>
                  <GridItem xs={12}>
                    <WzField error={err(`pricing.plans.${i}.name`)}>
                      <Input
                        label="Plan name"
                        value={pl.name}
                        onChange={(e) => patch(i, { name: e.target.value })}
                        placeholder="Pro"
                      />
                    </WzField>
                  </GridItem>
                  <GridItem xs={12}>
                    <Input
                      label="Price"
                      value={pl.price}
                      onChange={(e) => patch(i, { price: e.target.value })}
                      placeholder="$29"
                    />
                  </GridItem>
                  <GridItem xs={12}>
                    <Input
                      label="Period"
                      value={pl.period}
                      onChange={(e) => patch(i, { period: e.target.value })}
                      placeholder="/mo"
                    />
                  </GridItem>
                  <GridItem xs={12}>
                    <Input
                      label="Button label"
                      value={pl.cta}
                      onChange={(e) => patch(i, { cta: e.target.value })}
                      placeholder="Get Pro"
                    />
                  </GridItem>
                  <GridItem xs={12}>
                    <Switch
                      label="Highlight this plan"
                      checked={pl.highlighted}
                      onChange={(e) =>
                        patch(i, { highlighted: e.target.checked })
                      }
                    />
                  </GridItem>
                  <GridItem xs={12}>
                    <TagAdder
                      tags={pl.features}
                      onChange={(v) => patch(i, { features: v })}
                      placeholder="Add a feature…"
                    />
                    <TagList
                      tags={pl.features}
                      onRemove={(idx) =>
                        patch(i, {
                          features: pl.features.filter((_, j) => j !== idx),
                        })
                      }
                    />
                  </GridItem>
                </Grid>
                <div className="item-actions">
                  <RemoveButton onClick={() => remove(i)} label="Remove plan" />
                </div>
              </div>
            </Collapse>
          ))}
        </Stack>
        <Button variant="secondary" onClick={add} style={{ marginTop: 12 }}>
          <IconPlus size={16} /> Add plan
        </Button>
      </section>
    </div>
  );
}
