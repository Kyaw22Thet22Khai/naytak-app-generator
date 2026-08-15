/**
 * Read an image File, downscale it on a canvas, and return a compact data URL.
 * This keeps the self-contained generated HTML and localStorage small.
 */

export const IMAGE_MAX_DIM = 900;
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export function fileToResizedDataUrl(file, maxDim = IMAGE_MAX_DIM) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      reject(new Error("Image must be under 5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load the image."));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        const isPng = file.type === "image/png";
        if (!isPng) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const mime = isPng ? "image/png" : "image/jpeg";
        const dataUrl = canvas.toDataURL(mime, isPng ? undefined : 0.82);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
