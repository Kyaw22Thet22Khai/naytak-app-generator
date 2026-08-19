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
import { docsSlug, flattenDocs } from "../../model/docs.js";
import {
  generateDocsSite,
  describeDocs,
} from "../../generator/docsGenerator.js";
import {
  downloadFilesAsZip,
  downloadTextFile,
} from "../../generator/downloadZip.js";

export default function DocsExportStep({ model }) {
  const files = useMemo(() => generateDocsSite(model), [model]);
  const indexHtml = files["index.html"] || "";
  const slug = docsSlug(model);
  const articles = flattenDocs(model).length;

  const stats = [
    { label: "Categories", value: model.categories.length },
    { label: "Articles", value: articles },
    {
      label: "Words",
      value: flattenDocs(model).reduce(
        (n, { article }) =>
          n + (article.content || "").split(/\s+/).filter(Boolean).length,
        0,
      ),
    },
    { label: "Pages", value: Object.keys(files).length },
  ];

  return (
    <div className="wz-step">
      <Stack spacing={3}>
        <Alert color="success" title="Ready to export" showIcon>
          {describeDocs(model)}. The generated site is one self-contained HTML
          file with client-side navigation and search — no server, no build.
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
            onClick={() =>
              downloadTextFile(indexHtml, `${slug}.html`, "text/html")
            }>
            <IconFileCode size={18} /> Download index.html
          </Button>
          <CopyButton
            value={indexHtml}
            label="Copy HTML"
            copiedLabel="Copied!"
          />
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
            A live sandboxed render of the exact HTML you&rsquo;ll download —
            try the search box and sidebar links.
          </p>
          <iframe
            className="export-frame"
            title="Exported docs preview"
            sandbox="allow-scripts"
            srcDoc={indexHtml}
          />
        </div>
      </Stack>
    </div>
  );
}
