/**
 * Lightweight per-step validation for the portfolio wizard.
 * Returns { ok, errors: Array<{ path, message }> }. Design & Export are valid.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/|mailto:)/i;

function isUrl(value) {
  if (!value) return true;
  return URL_RE.test(String(value).trim());
}

function result(errors) {
  return { ok: errors.length === 0, errors };
}

export function validateStep(stepIndex, model) {
  switch (stepIndex) {
    case 0: {
      // Profile
      const errors = [];
      const p = model.profile;
      if (!p.name.trim())
        errors.push({
          path: "profile.name",
          message: "Please enter your full name.",
        });
      if (p.email && !EMAIL_RE.test(p.email.trim()))
        errors.push({
          path: "profile.email",
          message: "The email address doesn't look valid.",
        });
      if (p.avatarUrl && !isUrl(p.avatarUrl))
        errors.push({
          path: "profile.avatarUrl",
          message: "The avatar image URL must start with http(s)://",
        });
      if (p.resumeUrl && !isUrl(p.resumeUrl))
        errors.push({
          path: "profile.resumeUrl",
          message: "The resume URL must start with http(s)://",
        });
      return result(errors);
    }
    case 1: {
      // Content: socials + skills
      const errors = [];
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
      model.skills.forEach((s, i) => {
        if (!s.name.trim())
          errors.push({
            path: `skills.${i}.name`,
            message: `Skill ${i + 1} needs a name.`,
          });
      });
      return result(errors);
    }
    case 2: {
      // Work: projects + experience + education
      const errors = [];
      model.projects.forEach((p, i) => {
        if (!p.title.trim())
          errors.push({
            path: `projects.${i}.title`,
            message: `Project ${i + 1} needs a title.`,
          });
      });
      model.experience.forEach((x, i) => {
        if (!x.role.trim())
          errors.push({
            path: `experience.${i}.role`,
            message: `Experience ${i + 1} needs a role.`,
          });
      });
      model.education.forEach((ed, i) => {
        if (!ed.degree.trim() && ed.school.trim())
          errors.push({
            path: `education.${i}.degree`,
            message: `Education ${i + 1} has a school but no degree.`,
          });
      });
      return result(errors);
    }
    default:
      // Design & Export — always valid
      return result([]);
  }
}
