import { useState } from "react";
import {
  Button,
  Divider,
  EmptyState,
  Grid,
  GridItem,
  Input,
  Select,
  Stack,
  IconPlus,
} from "naytak-react-ui";
import { SOCIAL_PLATFORMS, SKILL_LEVELS } from "../../data/design.js";
import { RemoveButton } from "../ui.jsx";

export default function ContentStep({ model, update, fieldErrors }) {
  const [platform, setPlatform] = useState("github");
  const [url, setUrl] = useState("");
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState("80");
  const err = (path) => fieldErrors?.[path];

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

  const addSkill = () => {
    if (!skill.trim()) return;
    update("skills", [
      ...model.skills,
      { name: skill.trim(), level: Number(level) },
    ]);
    setSkill("");
  };
  const removeSkill = (i) =>
    update(
      "skills",
      model.skills.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <Stack spacing={3}>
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

          {model.socials.length === 0 ? (
            <EmptyState
              size="sm"
              title="No social links"
              description="Add GitHub, LinkedIn, X and more so visitors can find you."
            />
          ) : (
            <div className="wz-list">
              {model.socials.map((s, i) => {
                const meta = SOCIAL_PLATFORMS.find((p) => p.id === s.platform);
                const error = err(`socials.${i}.url`);
                return (
                  <div
                    className={`wz-list-row wz-list-row--stack${
                      error ? " wz-invalid" : ""
                    }`}
                    key={i}>
                    <div className="wz-row-top">
                      <span className="wz-row-main">
                        <strong>{meta?.label || s.platform}</strong>
                        <span className="wz-row-sub">{s.url}</span>
                      </span>
                      <RemoveButton
                        onClick={() => removeSocial(i)}
                        label={`Remove ${s.platform}`}
                      />
                    </div>
                    {error && <p className="wz-field-error">{error}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Skills</h3>
          <Grid container spacing={2}>
            <GridItem xs={12}>
              <Input
                label="Skill name"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="e.g. React"
              />
            </GridItem>
            <GridItem xs={12}>
              <Select
                label="Proficiency"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                options={SKILL_LEVELS.map((l) => ({
                  value: String(l),
                  label: `${l}%`,
                }))}
              />
            </GridItem>
            <GridItem xs={12}>
              <Button variant="secondary" block onClick={addSkill}>
                <IconPlus size={16} /> Add skill
              </Button>
            </GridItem>
          </Grid>

          {model.skills.length === 0 ? (
            <EmptyState
              size="sm"
              title="No skills"
              description="List the skills you want to showcase with a proficiency level."
            />
          ) : (
            <div className="wz-list">
              {model.skills.map((s, i) => {
                const error = err(`skills.${i}.name`);
                return (
                  <div
                    className={`wz-list-row wz-list-row--stack${
                      error ? " wz-invalid" : ""
                    }`}
                    key={i}>
                    <div className="wz-row-top">
                      <span className="wz-row-main">
                        <strong>{s.name}</strong>
                        <span className="wz-row-sub">{s.level}%</span>
                      </span>
                      <RemoveButton
                        onClick={() => removeSkill(i)}
                        label={`Remove ${s.name}`}
                      />
                    </div>
                    {error && <p className="wz-field-error">{error}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </Stack>
    </div>
  );
}
