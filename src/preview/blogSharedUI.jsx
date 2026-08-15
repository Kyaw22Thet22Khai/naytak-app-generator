/** Shared React components for the blog preview. */
import { getBlogDesignTokens } from "../model/blog.js";
import { formatDate } from "./blogShared.js";
import "./blogArticle.css";

/** Post cover image with a gradient fallback. */
export function BlogCover({ post, className, fallback }) {
  const src = post.coverDataUrl || post.coverUrl;
  if (src)
    return <img className={className} src={src} alt="" aria-hidden="true" />;
  return <div className={fallback || className} aria-hidden="true" />;
}

/** Blog-wide cover banner (renders nothing when there's no source). */
export function BlogBanner({ model, className }) {
  const src = model.meta.bannerDataUrl || model.meta.bannerUrl;
  if (!src) return null;
  return <img className={className} src={src} alt="" aria-hidden="true" />;
}

/** Individual post page (used when previewing one post). */
export function BlogArticle({ model, postIndex, onBack }) {
  const tokens = getBlogDesignTokens(model.design);
  const post = model.posts[postIndex];
  if (!post) return null;
  const m = model.meta;
  const paragraphs = (post.content || "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="ba" style={tokens}>
      <nav className="ba-topbar">
        <button type="button" className="ba-back" onClick={onBack}>
          ← Back to blog
        </button>
        <span className="ba-brand">{m.title || "Blog"}</span>
      </nav>
      <main className="ba-main">
        <article>
          <time className="ba-date">{formatDate(post.date) || "No date"}</time>
          <h1 className="ba-title">{post.title || "Untitled post"}</h1>
          {post.tags?.length > 0 && (
            <div className="ba-tags">
              {post.tags.map((t, i) => (
                <span className="ba-tag" key={i}>
                  {t}
                </span>
              ))}
            </div>
          )}
          {post.coverDataUrl || post.coverUrl ? (
            <img
              className="ba-cover"
              src={post.coverDataUrl || post.coverUrl}
              alt=""
              aria-hidden="true"
            />
          ) : null}
          <div className="ba-body">
            {paragraphs.length ? (
              paragraphs.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p>No content yet.</p>
            )}
          </div>
        </article>
      </main>
      <footer className="ba-footer">
        © {new Date().getFullYear()} {m.author || m.title || "Blog"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
