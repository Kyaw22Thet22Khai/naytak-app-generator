import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogArticle, BlogBanner } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogSidebar.css";

function initials(name) {
  return (name || "A")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Sidebar blog — content column + sticky author sidebar. */
export default function BlogSidebar({ model, postIndex, onSelectPost }) {
  const tokens = getBlogDesignTokens(model.design);
  const m = model.meta;
  const posts = orderedPosts(model);
  const avatarSrc = m.avatarDataUrl || m.avatarUrl;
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
    <div className="bls" style={tokens}>
      <nav className="bls-topbar">
        <span className="bls-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="bls-banner" />
      <header className="bls-masthead">
        <h1 className="bls-mh-title">{m.title || "Untitled Blog"}</h1>
        {m.tagline && <p className="bls-mh-tagline">{m.tagline}</p>}
      </header>
      <div className="bls-wrap">
        <main className="bls-main">
          {posts.length === 0 && <p className="bls-empty">No posts yet.</p>}
          {posts.map((p) => (
            <article className="bls-post" key={p.slug}>
              {p.coverDataUrl || p.coverUrl ? (
                <img
                  className="bls-cover"
                  src={p.coverDataUrl || p.coverUrl}
                  alt=""
                  aria-hidden="true"
                />
              ) : null}
              <div className="bls-body">
                <time className="bls-date">
                  {formatDate(p.date) || "No date"}
                </time>
                <button
                  type="button"
                  className="bls-title"
                  onClick={() => onSelectPost?.(p.index)}>
                  {p.title || "Untitled post"}
                </button>
                {p.excerpt && <p className="bls-excerpt">{p.excerpt}</p>}
                {p.tags?.length > 0 && (
                  <div className="bls-tags">
                    {p.tags.map((t, i) => (
                      <span className="bls-tag" key={i}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </main>
        <aside className="bls-aside">
          <div className="bls-card">
            {avatarSrc ? (
              <img className="bls-avatar" src={avatarSrc} alt={m.author} />
            ) : (
              <div className="bls-avatar bls-avatar-fallback">
                {initials(m.author)}
              </div>
            )}
            <h3 className="bls-card-title">{m.author || "Author"}</h3>
            {m.description && <p className="bls-card-text">{m.description}</p>}
            <SocialLinks
              socials={model.socials}
              listClass="bls-socials"
              itemClass="bls-social"
            />
          </div>
        </aside>
      </div>
      <footer className="bls-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
