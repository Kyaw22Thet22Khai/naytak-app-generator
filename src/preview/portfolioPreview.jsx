import ClassicTemplate from "./templates/classicTemplate.jsx";
import SplitTemplate from "./templates/splitTemplate.jsx";
import ShowcaseTemplate from "./templates/showcaseTemplate.jsx";
import MinimalTemplate from "./templates/minimalTemplate.jsx";

/**
 * Live preview dispatcher — renders the selected template.
 * Each template gets the full requirement model and applies its own layout.
 */
export default function PortfolioPreview({ model }) {
  switch (model.design.template) {
    case "split":
      return <SplitTemplate model={model} />;
    case "showcase":
      return <ShowcaseTemplate model={model} />;
    case "minimal":
      return <MinimalTemplate model={model} />;
    default:
      return <ClassicTemplate model={model} />;
  }
}
