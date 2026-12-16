/** Download a { path: content } file map as a ZIP archive. */
export async function downloadFilesAsZip(files, zipName = "portfolio.zip") {
  // Load JSZip on demand so it stays out of the initial bundle — it is only
  // needed the moment a user exports a ZIP.
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, zipName);
}

export function downloadTextFile(content, filename, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
