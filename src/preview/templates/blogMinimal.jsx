import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogArticle, BlogBanner } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogMinimal.css";

/** Minimal blog — typography-first, generous whitespace. */
export default function BlogMinimal({ model, postIndex, onSelectPost }) {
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
    <div className="bln" style={tokens}>
      <nav className="bln-topbar">
        <span className="bln-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="bln-banner" />
      <header className="bln-head">
        <h1 className="bln-head-title">{m.title || "Untitled Blog"}</h1>
        {m.tagline && <p className="bln-head-tagline">{m.tagline}</p>}
        <SocialLinks
          socials={model.socials}
          listClass="bln-socials"
          itemClass="bln-social"
        />
      </header>
      <main className="bln-layout">
        {posts.length === 0 && <p className="bln-empty">No posts yet.</p>}
        {posts.map((p) => (
          <article className="bln-post" key={p.slug}>
            <div className="bln-post-meta">
              <time>{formatDate(p.date) || "No date"}</time>
              <span className="bln-dot">·</span>
              <span className="bln-post-tags">
                {p.tags?.join(" · ") || "note"}
              </span>
            </div>
            <button
              type="button"
              className="bln-title"
              onClick={() => onSelectPost?.(p.index)}>
              {p.title || "Untitled post"}
            </button>
            {p.excerpt && <p className="bln-excerpt">{p.excerpt}</p>}
          </article>
        ))}
      </main>
      <footer className="bln-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
