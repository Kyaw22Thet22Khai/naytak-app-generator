import { getBlogDesignTokens } from "../../model/blog.js";
import { orderedPosts, formatDate } from "../blogShared.js";
import { BlogBanner } from "../blogSharedUI.jsx";
import { SocialLinks } from "../shared.jsx";
import "./blogJournal.css";

/** Journal blog — numbered, timeline-style index. */
export default function BlogJournal({ model }) {
  const tokens = getBlogDesignTokens(model.design);
  const m = model.meta;
  const posts = orderedPosts(model);
  return (
    <div className="blj" style={tokens}>
      <nav className="blj-topbar">
        <span className="blj-brand">{m.title || "Blog"}</span>
      </nav>
      <BlogBanner model={model} className="blj-banner" />
      <header className="blj-masthead">
        <div className="blj-mh-inner">
          <h1 className="blj-mh-title">{m.title || "Untitled Blog"}</h1>
          {m.tagline && <p className="blj-mh-tagline">{m.tagline}</p>}
          {m.description && <p className="blj-mh-desc">{m.description}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="blj-socials"
            itemClass="blj-social"
          />
        </div>
      </header>
      <main className="blj-layout">
        <div className="blj-list">
          {posts.length === 0 && <p className="blj-empty">No posts yet.</p>}
          {posts.map((p, idx) => (
            <article className="blj-entry" key={p.slug}>
              <div className="blj-num">
                {String(posts.length - idx).padStart(2, "0")}
              </div>
              <div className="blj-main">
                <time className="blj-date">
                  {formatDate(p.date) || "No date"}
                </time>
                <h2 className="blj-title">{p.title || "Untitled post"}</h2>
                {p.excerpt && <p className="blj-excerpt">{p.excerpt}</p>}
                {p.tags?.length > 0 && (
                  <div className="blj-tags">
                    {p.tags.map((t, i) => (
                      <span className="blj-tag" key={i}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
      <footer className="blj-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
