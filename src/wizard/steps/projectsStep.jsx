import {
  Button,
  Collapse,
  Divider,
  EmptyState,
  Grid,
  GridItem,
  Input,
  Stack,
  Textarea,
  IconPlus,
} from "naytak-react-ui";
import {
  RemoveButton,
  TagAdder,
  TagList,
  WzField,
  ImageUpload,
} from "../ui.jsx";

export default function ProjectsStep({ model, update, fieldErrors }) {
  const projects = model.projects;
  const experience = model.experience;
  const education = model.education;
  const err = (path) => fieldErrors?.[path];

  const addProject = () =>
    update("projects", [
      ...projects,
      {
        title: "",
        description: "",
        tech: [],
        imageUrl: "",
        imageDataUrl: "",
        liveUrl: "",
        repoUrl: "",
      },
    ]);
  const patchProject = (i, patch) =>
    update(
      "projects",
      projects.map((p, idx) => (idx === i ? { ...p, ...patch } : p)),
    );
  const removeProject = (i) =>
    update(
      "projects",
      projects.filter((_, idx) => idx !== i),
    );

  const addExperience = () =>
    update("experience", [
      ...experience,
      { role: "", company: "", period: "", bullets: [] },
    ]);
  const patchExperience = (i, patch) =>
    update(
      "experience",
      experience.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    );
  const removeExperience = (i) =>
    update(
      "experience",
      experience.filter((_, idx) => idx !== i),
    );

  const addEducation = () =>
    update("education", [...education, { degree: "", school: "", year: "" }]);
  const patchEducation = (i, patch) =>
    update(
      "education",
      education.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    );
  const removeEducation = (i) =>
    update(
      "education",
      education.filter((_, idx) => idx !== i),
    );

  return (
    <div className="wz-step">
      <Stack spacing={4}>
        <section>
          <h3 className="wz-heading">Projects</h3>
          {projects.length === 0 ? (
            <EmptyState
              size="sm"
              title="No projects yet"
              description="Showcase your best work here."
            />
          ) : (
            <Stack spacing={2}>
              {projects.map((p, i) => (
                <Collapse
                  key={i}
                  title={p.title || `Project ${i + 1}`}
                  defaultOpen={i === 0}>
                  <div className="collapse-body">
                    <Grid container spacing={2}>
                      <GridItem xs={12}>
                        <WzField error={err(`projects.${i}.title`)}>
                          <Input
                            label="Title"
                            value={p.title}
                            onChange={(e) =>
                              patchProject(i, { title: e.target.value })
                            }
                            placeholder="Project name"
                          />
                        </WzField>
                      </GridItem>
                      <GridItem xs={12}>
                        <Textarea
                          label="Description"
                          rows={3}
                          value={p.description}
                          onChange={(e) =>
                            patchProject(i, { description: e.target.value })
                          }
                          placeholder="What does it do, and what impact did it have?"
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <Input
                          label="Live URL"
                          value={p.liveUrl}
                          onChange={(e) =>
                            patchProject(i, { liveUrl: e.target.value })
                          }
                          placeholder="https://…"
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <Input
                          label="Repo URL"
                          value={p.repoUrl}
                          onChange={(e) =>
                            patchProject(i, { repoUrl: e.target.value })
                          }
                          placeholder="https://…"
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <ImageUpload
                          label="Project image"
                          value={p.imageDataUrl}
                          onChange={(v) => patchProject(i, { imageDataUrl: v })}
                          hint="Optional — shown on image-led templates."
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <span className="wz-label">Tech stack</span>
                        <TagAdder
                          tags={p.tech}
                          onChange={(tech) => patchProject(i, { tech })}
                          placeholder="e.g. React"
                        />
                        <TagList
                          tags={p.tech}
                          onRemove={(idx) =>
                            patchProject(i, {
                              tech: p.tech.filter((_, j) => j !== idx),
                            })
                          }
                        />
                      </GridItem>
                    </Grid>
                    <div className="item-actions">
                      <RemoveButton
                        onClick={() => removeProject(i)}
                        label="Remove project"
                      />
                    </div>
                  </div>
                </Collapse>
              ))}
            </Stack>
          )}
          <Button
            variant="secondary"
            onClick={addProject}
            style={{ marginTop: 12 }}>
            <IconPlus size={16} /> Add project
          </Button>
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Experience</h3>
          {experience.length === 0 ? (
            <EmptyState
              size="sm"
              title="No experience"
              description="Add roles to build your career timeline."
            />
          ) : (
            <Stack spacing={2}>
              {experience.map((e, i) => (
                <Collapse
                  key={i}
                  title={`${e.role || "Role"}${e.company ? ` · ${e.company}` : ""}`}>
                  <div className="collapse-body">
                    <Grid container spacing={2}>
                      <GridItem xs={12}>
                        <WzField error={err(`experience.${i}.role`)}>
                          <Input
                            label="Role"
                            value={e.role}
                            onChange={(ev) =>
                              patchExperience(i, { role: ev.target.value })
                            }
                          />
                        </WzField>
                      </GridItem>
                      <GridItem xs={12}>
                        <Input
                          label="Company"
                          value={e.company}
                          onChange={(ev) =>
                            patchExperience(i, { company: ev.target.value })
                          }
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <Input
                          label="Period"
                          value={e.period}
                          onChange={(ev) =>
                            patchExperience(i, { period: ev.target.value })
                          }
                          placeholder="2022 — Present"
                        />
                      </GridItem>
                      <GridItem xs={12}>
                        <span className="wz-label">Highlights</span>
                        <TagAdder
                          tags={e.bullets}
                          onChange={(bullets) =>
                            patchExperience(i, { bullets })
                          }
                          placeholder="e.g. Led the redesign"
                        />
                        <TagList
                          tags={e.bullets}
                          onRemove={(idx) =>
                            patchExperience(i, {
                              bullets: e.bullets.filter((_, j) => j !== idx),
                            })
                          }
                        />
                      </GridItem>
                    </Grid>
                    <div className="item-actions">
                      <RemoveButton
                        onClick={() => removeExperience(i)}
                        label="Remove role"
                      />
                    </div>
                  </div>
                </Collapse>
              ))}
            </Stack>
          )}
          <Button
            variant="secondary"
            onClick={addExperience}
            style={{ marginTop: 12 }}>
            <IconPlus size={16} /> Add role
          </Button>
        </section>

        <Divider />

        <section>
          <h3 className="wz-heading">Education</h3>
          {education.length === 0 ? (
            <EmptyState
              size="sm"
              title="No education"
              description="Add degrees or certifications (optional)."
            />
          ) : (
            <div className="wz-list">
              {education.map((e, i) => {
                const error = err(`education.${i}.degree`);
                return (
                  <div
                    className={`wz-list-row wz-list-row--stack${
                      error ? " wz-invalid" : ""
                    }`}
                    key={i}>
                    <div className="wz-row-top">
                      <span className="wz-row-main">
                        <strong>{e.degree || "Untitled degree"}</strong>
                        <span className="wz-row-sub">
                          {e.school}
                          {e.school && e.year ? " · " : ""}
                          {e.year}
                        </span>
                      </span>
                      <div className="wz-row-actions">
                        <Button
                          variant="light"
                          size="sm"
                          onClick={() =>
                            patchEducation(i, {
                              degree: prompt("Degree", e.degree) ?? e.degree,
                            })
                          }
                          aria-label={`Edit degree ${i + 1}`}>
                          ✎
                        </Button>
                        <RemoveButton
                          onClick={() => removeEducation(i)}
                          label="Remove education"
                        />
                      </div>
                    </div>
                    {error && <p className="wz-field-error">{error}</p>}
                  </div>
                );
              })}
            </div>
          )}
          <Button
            variant="secondary"
            onClick={addEducation}
            style={{ marginTop: 12 }}>
            <IconPlus size={16} /> Add education
          </Button>
        </section>
      </Stack>
    </div>
  );
}
