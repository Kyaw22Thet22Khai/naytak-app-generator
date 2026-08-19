import {
  Button,
  Collapse,
  Divider,
  Grid,
  GridItem,
  Input,
  Stack,
  Switch,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import { RemoveButton, WzField } from "../ui.jsx";

const emptyFaq = () => ({ q: "", a: "" });

export default function LandingFaqContactStep({ model, update, fieldErrors }) {
  const faq = model.faq;
  const contact = model.contact;
  const err = (path) => fieldErrors?.[path];

  const addFaq = () => update("faq", [...faq, emptyFaq()]);
  const patchFaq = (i, p) =>
    update(
      "faq",
      faq.map((f, idx) => (idx === i ? { ...f, ...p } : f)),
    );
  const removeFaq = (i) =>
    update(
      "faq",
      faq.filter((_, idx) => idx !== i),
    );

  const toggleSection = (key, v) =>
    update("sections.enabled", { ...model.sections.enabled, [key]: v });

  return (
    <div className="wz-step">
      <section>
        <h3 className="wz-heading">Sections</h3>
        <p className="wz-hint">Turn whole sections of the page on or off.</p>
        <Grid container spacing={2}>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Hero"
              checked={model.sections.enabled.hero}
              onChange={(e) => toggleSection("hero", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Features"
              checked={model.sections.enabled.features}
              onChange={(e) => toggleSection("features", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Pricing"
              checked={model.sections.enabled.pricing}
              onChange={(e) => toggleSection("pricing", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="FAQ"
              checked={model.sections.enabled.faq}
              onChange={(e) => toggleSection("faq", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Contact"
              checked={model.sections.enabled.contact}
              onChange={(e) => toggleSection("contact", e.target.checked)}
            />
          </GridItem>
          <GridItem xs={12} sm={6}>
            <Switch
              label="Bottom CTA band"
              checked={model.sections.enabled.cta}
              onChange={(e) => toggleSection("cta", e.target.checked)}
            />
          </GridItem>
        </Grid>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Frequently asked questions</h3>
        <Stack spacing={2}>
          {faq.map((f, i) => (
            <Collapse
              key={i}
              title={f.q || `Question ${i + 1}`}
              defaultOpen={i === 0}>
              <div className="collapse-body">
                <Grid container spacing={2}>
                  <GridItem xs={12}>
                    <WzField error={err(`faq.${i}.q`)}>
                      <Input
                        label="Question"
                        value={f.q}
                        onChange={(e) => patchFaq(i, { q: e.target.value })}
                        placeholder="How fast can I get set up?"
                      />
                    </WzField>
                  </GridItem>
                  <GridItem xs={12}>
                    <WzField error={err(`faq.${i}.a`)}>
                      <Textarea
                        label="Answer"
                        rows={3}
                        value={f.a}
                        onChange={(e) => patchFaq(i, { a: e.target.value })}
                        placeholder="A clear, friendly answer…"
                      />
                    </WzField>
                  </GridItem>
                </Grid>
                <div className="item-actions">
                  <RemoveButton
                    onClick={() => removeFaq(i)}
                    label="Remove question"
                  />
                </div>
              </div>
            </Collapse>
          ))}
        </Stack>
        <Button variant="secondary" onClick={addFaq} style={{ marginTop: 12 }}>
          <IconPlus size={16} /> Add question
        </Button>
      </section>

      <Divider />

      <section>
        <h3 className="wz-heading">Contact</h3>
        <Grid container spacing={2}>
          <GridItem xs={12}>
            <Input
              label="Heading"
              value={contact.heading}
              onChange={(e) => update("contact.heading", e.target.value)}
              placeholder="Get in touch"
            />
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Subheading"
              value={contact.subheading}
              onChange={(e) => update("contact.subheading", e.target.value)}
              placeholder="We'd love to hear from you."
            />
          </GridItem>
          <GridItem xs={12}>
            <WzField error={err("contact.email")}>
              <Input
                label="Email"
                type="email"
                value={contact.email}
                onChange={(e) => update("contact.email", e.target.value)}
                placeholder="hello@example.com"
              />
            </WzField>
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Phone"
              value={contact.phone}
              onChange={(e) => update("contact.phone", e.target.value)}
              placeholder="+1 555 010 7788"
            />
          </GridItem>
          <GridItem xs={12}>
            <Input
              label="Location"
              value={contact.location}
              onChange={(e) => update("contact.location", e.target.value)}
              placeholder="San Francisco, CA"
            />
          </GridItem>
        </Grid>
      </section>
    </div>
  );
}
