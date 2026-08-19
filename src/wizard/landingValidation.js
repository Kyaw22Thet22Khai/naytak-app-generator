/** Lightweight per-step validation for the landing page wizard. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/|mailto:)/i;

function isUrl(value) {
  if (!value) return true;
  return URL_RE.test(String(value).trim());
}

function result(errors) {
  return { ok: errors.length === 0, errors };
}

export function validateLandingStep(stepIndex, model) {
  switch (stepIndex) {
    case 0: {
      // Site
      const errors = [];
      if (!model.meta.siteName.trim())
        errors.push({
          path: "meta.siteName",
          message: "Please give your product or brand a name.",
        });
      return result(errors);
    }
    case 1: {
      // Hero
      const errors = [];
      if (!model.hero.heading.trim())
        errors.push({
          path: "hero.heading",
          message: "Your hero needs a headline.",
        });
      [
        ["primaryCtaUrl", "primary"],
        ["secondaryCtaUrl", "secondary"],
      ].forEach(([field, label]) => {
        if (model.hero[field] && !isUrl(model.hero[field]))
          errors.push({
            path: `hero.${field}`,
            message: `The ${label} button link must be a valid URL.`,
          });
      });
      return result(errors);
    }
    case 2: {
      // Features
      const errors = [];
      model.features.forEach((f, i) => {
        if (!f.title.trim())
          errors.push({
            path: `features.${i}.title`,
            message: `Feature ${i + 1} needs a title.`,
          });
        if (!f.description.trim())
          errors.push({
            path: `features.${i}.description`,
            message: `Feature ${i + 1} needs a description.`,
          });
      });
      return result(errors);
    }
    case 3: {
      // Pricing
      const errors = [];
      model.pricing.plans.forEach((p, i) => {
        if (!p.name.trim())
          errors.push({
            path: `pricing.plans.${i}.name`,
            message: `Plan ${i + 1} needs a name.`,
          });
      });
      return result(errors);
    }
    case 4: {
      // FAQ & contact
      const errors = [];
      model.faq.forEach((f, i) => {
        if (!f.q.trim())
          errors.push({
            path: `faq.${i}.q`,
            message: `Question ${i + 1} needs text.`,
          });
        if (!f.a.trim())
          errors.push({
            path: `faq.${i}.a`,
            message: `Answer ${i + 1} needs text.`,
          });
      });
      if (model.contact.email && !EMAIL_RE.test(model.contact.email.trim()))
        errors.push({
          path: "contact.email",
          message: "The contact email doesn't look valid.",
        });
      return result(errors);
    }
    default:
      // Theme, Export — always valid
      return result([]);
  }
}
