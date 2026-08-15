import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogArticle, BlogBanner, BlogCover } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogMagazine.css";

/** Magazine blog — featured hero post + image-led grid. */
export default function BlogMagazine({ model, postIndex, onSelectPost }) {
  const tokens = getBlogDesignTokens(model.design);
  const m = model.meta;
  const posts = orderedPosts(model);
  const [hero, ...rest] = posts;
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
    <div className="blm" style={tokens}>
      <nav className="blm-topbar">
        <span className="blm-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="blm-banner" />
      <header className="blm-masthead">
        <h1 className="blm-mh-title">{m.title || "Untitled Blog"}</h1>
        {m.tagline && <p className="blm-mh-tagline">{m.tagline}</p>}
        {m.description && <p className="blm-mh-desc">{m.description}</p>}
        <SocialLinks
          socials={model.socials}
          listClass="blm-socials"
          itemClass="blm-social"
        />
      </header>
      <main className="blm-layout">
        {hero && (
          <article className="blm-hero">
            <BlogCover
              post={hero}
              className="blm-hero-img"
              fallback="blm-hero-img blm-fallback"
            />
            <div className="blm-hero-body">
              <time className="blm-date">
                {formatDate(hero.date) || "No date"}
              </time>
              <button
                type="button"
                className="blm-hero-title"
                onClick={() => onSelectPost?.(hero.index)}>
                {hero.title || "Untitled post"}
              </button>
              {hero.excerpt && (
                <p className="blm-hero-excerpt">{hero.excerpt}</p>
              )}
              {hero.tags?.length > 0 && (
                <div className="blm-tags">
                  {hero.tags.map((t, i) => (
                    <span className="blm-tag" key={i}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>
        )}
        {rest.length > 0 && (
          <div className="blm-grid">
            {rest.map((p) => (
              <article className="blm-card" key={p.slug}>
                <BlogCover
                  post={p}
                  className="blm-card-img"
                  fallback="blm-card-img blm-fallback"
                />
                <div className="blm-card-body">
                  <time className="blm-date">
                    {formatDate(p.date) || "No date"}
                  </time>
                  <button
                    type="button"
                    className="blm-card-title"
                    onClick={() => onSelectPost?.(p.index)}>
                    {p.title || "Untitled post"}
                  </button>
                  {p.excerpt && <p className="blm-card-excerpt">{p.excerpt}</p>}
                  {p.tags?.length > 0 && (
                    <div className="blm-tags">
                      {p.tags.map((t, i) => (
                        <span className="blm-tag" key={i}>
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
        {posts.length === 0 && <p className="blm-empty">No posts yet.</p>}
      </main>
      <footer className="blm-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
