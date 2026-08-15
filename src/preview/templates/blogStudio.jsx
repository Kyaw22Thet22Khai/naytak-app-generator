import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogArticle, BlogBanner, BlogCover } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogStudio.css";

/** Studio blog — bold editorial style with large cover images. */
export default function BlogStudio({ model, postIndex, onSelectPost }) {
  const tokens = getBlogDesignTokens(model.design);
  const m = model.meta;
  const posts = orderedPosts(model);
  if (postIndex != null) {
    return (
      <BlogArticle
        model={model}
        postIndex={postIndex}
        onBack={() => onSelectPost?.(null)}
      />
    );
  }
  return (
    <div className="blt" style={tokens}>
      <nav className="blt-topbar">
        <span className="blt-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="blt-banner" />
      <header className="blt-masthead">
        <div className="blt-mh-inner">
          <h1 className="blt-mh-title">{m.title || "Untitled Blog"}</h1>
          {m.tagline && <p className="blt-mh-tagline">{m.tagline}</p>}
          {m.description && <p className="blt-mh-desc">{m.description}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="blt-socials"
            itemClass="blt-social"
          />
        </div>
      </header>
      <main className="blt-layout">
        {posts.length === 0 && <p className="blt-empty">No posts yet.</p>}
        {posts.map((p) => (
          <article className="blt-post" key={p.slug}>
            <BlogCover
              post={p}
              className="blt-cover"
              fallback="blt-cover blt-fallback"
            />
            <div className="blt-body">
              <time className="blt-date">
                {formatDate(p.date) || "No date"}
              </time>
              <button
                type="button"
                className="blt-title"
                onClick={() => onSelectPost?.(p.index)}>
                {p.title || "Untitled post"}
              </button>
              {p.excerpt && <p className="blt-excerpt">{p.excerpt}</p>}
              {p.tags?.length > 0 && (
                <div className="blt-tags">
                  {p.tags.map((t, i) => (
                    <span className="blt-tag" key={i}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
      </main>
      <footer className="blt-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
