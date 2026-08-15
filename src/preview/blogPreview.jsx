import BlogClassic from "./templates/blogClassic.jsx";
import BlogMagazine from "./templates/blogMagazine.jsx";
import BlogMinimal from "./templates/blogMinimal.jsx";
import BlogSidebar from "./templates/blogSidebar.jsx";
import BlogJournal from "./templates/blogJournal.jsx";
import BlogStudio from "./templates/blogStudio.jsx";

/** Dispatcher: render the blog preview for the selected template. */
export default function BlogPreview({ model, postIndex, onSelectPost }) {
  switch (model.design.template) {
    case "magazine":
      return (
        <BlogMagazine
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
    case "minimal":
      return (
        <BlogMinimal
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
    case "sidebar":
      return (
        <BlogSidebar
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
    case "journal":
      return (
        <BlogJournal
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
    case "studio":
      return (
        <BlogStudio
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
    default:
      return (
        <BlogClassic
          model={model}
          postIndex={postIndex}
          onSelectPost={onSelectPost}
        />
      );
  }
}
