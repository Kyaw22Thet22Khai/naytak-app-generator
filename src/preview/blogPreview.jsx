import BlogClassic from "./templates/blogClassic.jsx";
import BlogMagazine from "./templates/blogMagazine.jsx";
import BlogMinimal from "./templates/blogMinimal.jsx";
import BlogSidebar from "./templates/blogSidebar.jsx";
import BlogJournal from "./templates/blogJournal.jsx";
import BlogStudio from "./templates/blogStudio.jsx";

/** Dispatcher: render the blog preview for the selected template. */
export default function BlogPreview({ model }) {
  switch (model.design.template) {
    case "magazine":
      return <BlogMagazine model={model} />;
    case "minimal":
      return <BlogMinimal model={model} />;
    case "sidebar":
      return <BlogSidebar model={model} />;
    case "journal":
      return <BlogJournal model={model} />;
    case "studio":
      return <BlogStudio model={model} />;
    default:
      return <BlogClassic model={model} />;
  }
}
