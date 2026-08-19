/** Lightweight per-step validation for the docs wizard. */

function result(errors) {
  return { ok: errors.length === 0, errors };
}

export function validateDocsStep(stepIndex, model) {
  switch (stepIndex) {
    case 0: {
      // Site
      const errors = [];
      if (!model.meta.title.trim())
        errors.push({
          path: "meta.title",
          message: "Please give your docs a title.",
        });
      return result(errors);
    }
    case 1: {
      // Content
      const errors = [];
      model.categories.forEach((cat, c) => {
        if (!cat.name.trim())
          errors.push({
            path: `categories.${c}.name`,
            message: `Category ${c + 1} needs a name.`,
          });
        (cat.articles || []).forEach((a, i) => {
          if (!a.title.trim())
            errors.push({
              path: `categories.${c}.articles.${i}.title`,
              message: `"${cat.name || `Category ${c + 1}`}" needs a title for article ${i + 1}.`,
            });
        });
      });
      return result(errors);
    }
    default:
      // Theme, Export — always valid
      return result([]);
  }
}
