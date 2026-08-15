import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogArticle, BlogBanner } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogClassic.css";

/** Classic blog — centered masthead + single-column post list. */
export default function BlogClassic({ model, postIndex, onSelectPost }) {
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
    <div className="bl" style={tokens}>
      <nav className="bl-topbar">
        <span className="bl-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="bl-banner" />
      <header className="bl-masthead">
        <div className="bl-mh-inner">
          <h1 className="bl-mh-title">{m.title || "Untitled Blog"}</h1>
          {m.tagline && <p className="bl-mh-tagline">{m.tagline}</p>}
          {m.description && <p className="bl-mh-desc">{m.description}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="bl-socials"
            itemClass="bl-social"
          />
        </div>
      </header>
      <main className="bl-layout">
        <div className="bl-posts">
          {posts.length === 0 && <p className="bl-empty">No posts yet.</p>}
          {posts.map((p) => (
            <article className="bl-post" key={p.slug}>
              {p.coverDataUrl || p.coverUrl ? (
                <img
                  className="bl-post-cover"
                  src={p.coverDataUrl || p.coverUrl}
                  alt=""
                  aria-hidden="true"
                />
              ) : null}
              <time className="bl-date">{formatDate(p.date) || "No date"}</time>
              <button
                type="button"
                className="bl-post-title"
                onClick={() => onSelectPost?.(p.index)}>
                {p.title || "Untitled post"}
              </button>
              {p.excerpt && <p className="bl-excerpt">{p.excerpt}</p>}
              {p.tags?.length > 0 && (
                <div className="bl-tags">
                  {p.tags.map((t, i) => (
                    <span className="bl-tag" key={i}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
      <footer className="bl-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
