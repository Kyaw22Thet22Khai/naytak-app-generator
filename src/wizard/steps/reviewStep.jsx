import { useMemo } from "react";
import {
  Alert,
  Button,
  Card,
  CopyButton,
  Grid,
  GridItem,
  Stack,
  IconDownload,
  IconFileCode,
} from "naytak-react-ui";
import {
  generatePortfolioSite,
  describeSite,
  portfolioSlug,
} from "../../generator/htmlGenerator.js";
import {
  downloadFilesAsZip,
  downloadTextFile,
} from "../../generator/downloadZip.js";

export default function ReviewStep({ model }) {
  const files = useMemo(() => generatePortfolioSite(model), [model]);
  const html = files["index.html"];
  const slug = portfolioSlug(model);

  const stats = [
    {
      label: "Sections",
      value: Object.values(model.sections.enabled).filter(Boolean).length,
    },
    { label: "Projects", value: model.projects.length },
    { label: "Skills", value: model.skills.length },
    { label: "Roles", value: model.experience.length },
  ];

  return (
    <div className="wz-step">
      <Stack spacing={3}>
        <Alert color="success" title="Ready to export" showIcon>
          {describeSite(model)}. The generated site is fully self-contained — no
          build step needed.
        </Alert>

        <Grid container spacing={2}>
          {stats.map((s) => (
            <GridItem xs={6} sm={3} key={s.label}>
              <Card size="sm" className="stat-card">
                <strong className="stat-value">{s.value}</strong>
                <span className="stat-label">{s.label}</span>
              </Card>
            </GridItem>
          ))}
        </Grid>

        <Stack direction="row" spacing={2} wrap>
          <Button
            variant="primary"
            onClick={() => downloadFilesAsZip(files, `${slug}.zip`)}>
            <IconDownload size={18} /> Download ZIP
          </Button>
          <Button
            variant="secondary"
            onClick={() => downloadTextFile(html, `${slug}.html`, "text/html")}>
            <IconFileCode size={18} /> Download index.html
          </Button>
          <CopyButton value={html} label="Copy HTML" copiedLabel="Copied!" />
        </Stack>

        <div>
          <h3 className="wz-heading">Generated files</h3>
          <div className="wz-list">
            {Object.entries(files).map(([path, content]) => (
              <div className="wz-list-row" key={path}>
                <span className="wz-row-main">
                  <strong>{path}</strong>
                  <span className="wz-row-sub">
                    {(content.length / 1024).toFixed(1)} KB
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="wz-heading">Exported preview</h3>
          <p className="wz-hint">
            This is exactly what&apos;s inside the downloaded file — a plain
            HTML page.
          </p>
          <iframe
            className="export-frame"
            title="Exported site preview"
            sandbox="allow-scripts"
            srcDoc={html}
          />
        </div>
      </Stack>
    </div>
  );
}
