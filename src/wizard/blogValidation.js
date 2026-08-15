/** Lightweight per-step validation for the blog wizard. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/|mailto:)/i;

function isUrl(value) {
  if (!value) return true;
  return URL_RE.test(String(value).trim());
}

function result(errors) {
  return { ok: errors.length === 0, errors };
}

export function validateBlogStep(stepIndex, model) {
  switch (stepIndex) {
    case 0: {
      // Site / info
      const errors = [];
      const m = model.meta;
      if (!m.title.trim())
        errors.push({
          path: "meta.title",
          message: "Please give your blog a name.",
        });
      if (m.email && !EMAIL_RE.test(m.email.trim()))
        errors.push({
          path: "meta.email",
          message: "The email address doesn't look valid.",
        });
      model.socials.forEach((s, i) => {
        const path = `socials.${i}.url`;
        if (!s.url.trim())
          errors.push({
            path,
            message: `Social link ${i + 1} (${s.platform}) needs a URL.`,
          });
        else if (!isUrl(s.url))
          errors.push({
            path,
            message: `Social link ${i + 1} (${s.platform}) must be a valid URL.`,
          });
      });
      return result(errors);
    }
    case 1: {
      // Posts
      const errors = [];
      model.posts.forEach((p, i) => {
        if (!p.title.trim())
          errors.push({
            path: `posts.${i}.title`,
            message: `Post ${i + 1} needs a title.`,
          });
        if (p.date && !/^\d{4}-\d{2}-\d{2}$/.test(p.date.trim()))
          errors.push({
            path: `posts.${i}.date`,
            message: `Post ${i + 1}: date should look like 2026-05-12.`,
          });
      });
      return result(errors);
    }
    default:
      // Theme, Color, Export — always valid
      return result([]);
  }
}
