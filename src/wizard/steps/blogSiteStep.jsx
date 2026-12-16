import { useState } from "react";
import {
  Button,
  Divider,
  Grid,
  GridItem,
  Input,
  Select,
  Stack,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import { SOCIAL_PLATFORMS } from "../../data/design.js";
import { CharCount, ImageUpload, RemoveButton, WzField } from "../ui.jsx";

/** Step 1 — blog identity, author, and social links. */
export default function BlogSiteStep({ model, update, fieldErrors }) {
  const m = model.meta;
  const err = (path) => fieldErrors?.[path];
  const [platform, setPlatform] = useState("github");
  const [url, setUrl] = useState("");

  const addSocial = () => {
    if (!url.trim()) return;
    update("socials", [...model.socials, { platform, url: url.trim() }]);
    setUrl("");
  };
  const removeSocial = (i) =>
    update(
      "socials",
      model.socials.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <Stack spacing={3}>
        <section>
          <h3 className="wz-heading">Blog info</h3>
          <Grid container spacing={3}>
            <GridItem xs={12}>
              <WzField error={err("meta.title")}>
                <Input
                  label="Blog name"
                  value={m.title}
                  onChange={(e) => update("meta.title", e.target.value)}
                  placeholder="The Craft Log"
                />
              </WzField>
            </GridItem>
            <GridItem xs={12}>
              <Input
                label="Tagline"
                value={m.tagline}
                onChange={(e) => update("meta.tagline", e.target.value)}
                placeholder="Notes on design, code, and building things that last."
              />
              <CharCount
                value={m.tagline}
                recommended={60}
                hint="one memorable line"
              />
            </GridItem>
            <GridItem xs={12}>
              <Textarea
                label="Description"
                rows={3}
                value={m.description}
                onChange={(e) => update("meta.description", e.target.value)}
                placeholder="A short paragraph about what this blog covers."
              />
              <CharCount
                value={m.description}
                recommended={160}
                hint="used for search & social previews"
              />
            </GridItem>
          </Grid>
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Author</h3>
          <Grid container spacing={3}>
            <GridItem xs={12}>
              <Input
                label="Author name"
                value={m.author}
                onChange={(e) => update("meta.author", e.target.value)}
                placeholder="Ava Chen"
              />
            </GridItem>
            <GridItem xs={12}>
              <ImageUpload
                label="Author photo"
                value={m.avatarDataUrl}
                onChange={(v) => update("meta.avatarDataUrl", v)}
                hint="Optional — shown in the sidebar/header."
              />
            </GridItem>
            <GridItem xs={12}>
              <ImageUpload
                label="Banner image"
                value={m.bannerDataUrl}
                onChange={(v) => update("meta.bannerDataUrl", v)}
                hint="A wide cover image at the top of your blog (optional)."
              />
            </GridItem>
            <GridItem xs={12}>
              <WzField error={err("meta.email")}>
                <Input
                  label="Email"
                  type="email"
                  value={m.email}
                  onChange={(e) => update("meta.email", e.target.value)}
                  placeholder="you@example.com"
                />
              </WzField>
            </GridItem>
            <GridItem xs={12}>
              <Input
                label="Location"
                value={m.location}
                onChange={(e) => update("meta.location", e.target.value)}
                placeholder="City, Country"
              />
            </GridItem>
          </Grid>
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Social links</h3>
          <Grid container spacing={2}>
            <GridItem xs={12}>
              <Select
                label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                options={SOCIAL_PLATFORMS.map((s) => ({
                  value: s.id,
                  label: s.label,
                }))}
              />
            </GridItem>
            <GridItem xs={12}>
              <Input
                label="URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={
                  SOCIAL_PLATFORMS.find((s) => s.id === platform)?.placeholder
                }
              />
            </GridItem>
            <GridItem xs={12}>
              <Button variant="secondary" block onClick={addSocial}>
                <IconPlus size={16} /> Add social
              </Button>
            </GridItem>
          </Grid>
          {model.socials.map((s, i) => (
            <div className="wz-list-row" key={i}>
              <span className="wz-row-main">
                <strong>{s.platform}</strong>
                <span className="wz-row-sub">{s.url}</span>
              </span>
              <RemoveButton
                label={`Remove ${s.platform}`}
                onClick={() => removeSocial(i)}
              />
            </div>
          ))}
        </section>
      </Stack>
    </div>
  );
}
