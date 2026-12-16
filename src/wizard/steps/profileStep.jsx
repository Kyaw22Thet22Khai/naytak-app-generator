import { Grid, GridItem, Input, Textarea } from "naytak-react-ui";
import { CharCount, ImageUpload, WzField } from "../ui.jsx";

export default function ProfileStep({ model, update, fieldErrors }) {
  const p = model.profile;
  const err = (path) => fieldErrors?.[path];
  return (
    <div className="wz-step">
      <Grid container spacing={3}>
        <GridItem xs={12}>
          <WzField error={err("profile.name")}>
            <Input
              label="Full name"
              value={p.name}
              onChange={(e) => update("profile.name", e.target.value)}
              placeholder="Jane Doe"
            />
          </WzField>
        </GridItem>
        <GridItem xs={12}>
          <Input
            label="Role / Title"
            value={p.title}
            onChange={(e) => update("profile.title", e.target.value)}
            placeholder="Frontend Engineer"
          />
        </GridItem>
        <GridItem xs={12}>
          <Input
            label="Tagline"
            value={p.tagline}
            onChange={(e) => update("profile.tagline", e.target.value)}
            placeholder="A short, punchy sentence about you"
          />
          <CharCount
            value={p.tagline}
            recommended={60}
            hint="one memorable line"
          />
        </GridItem>
        <GridItem xs={12}>
          <Textarea
            label="About"
            rows={4}
            value={p.about}
            onChange={(e) => update("profile.about", e.target.value)}
            placeholder="Tell your story…"
          />
          <CharCount
            value={p.about}
            recommended={250}
            hint="a short intro reads best"
          />
        </GridItem>
        <GridItem xs={12}>
          <WzField error={err("profile.email")}>
            <Input
              label="Email"
              type="email"
              value={p.email}
              onChange={(e) => update("profile.email", e.target.value)}
              placeholder="you@example.com"
            />
          </WzField>
        </GridItem>
        <GridItem xs={12}>
          <Input
            label="Phone"
            value={p.phone}
            onChange={(e) => update("profile.phone", e.target.value)}
            placeholder="+1 555 000 0000"
          />
        </GridItem>
        <GridItem xs={12}>
          <Input
            label="Location"
            value={p.location}
            onChange={(e) => update("profile.location", e.target.value)}
            placeholder="City, Country"
          />
        </GridItem>
        <GridItem xs={12}>
          <ImageUpload
            label="Profile photo"
            value={p.avatarDataUrl}
            onChange={(v) => update("profile.avatarDataUrl", v)}
            hint="Upload from your device (optional)."
          />
        </GridItem>
        <GridItem xs={12}>
          <ImageUpload
            label="Banner image"
            value={p.bannerDataUrl}
            onChange={(v) => update("profile.bannerDataUrl", v)}
            hint="A wide cover image shown at the top of your portfolio (optional)."
          />
        </GridItem>
        <GridItem xs={12}>
          <WzField error={err("profile.resumeUrl")}>
            <Input
              label="Resume / CV URL"
              value={p.resumeUrl}
              onChange={(e) => update("profile.resumeUrl", e.target.value)}
              placeholder="https://…"
            />
          </WzField>
        </GridItem>
      </Grid>
    </div>
  );
}
