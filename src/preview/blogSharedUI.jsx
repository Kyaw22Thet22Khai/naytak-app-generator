/** Shared React components for the blog preview. */

/** Post cover image with a gradient fallback. */
export function BlogCover({ post, className, fallback }) {
  const src = post.coverDataUrl || post.coverUrl;
  if (src)
    return <img className={className} src={src} alt="" aria-hidden="true" />;
  return <div className={fallback || className} aria-hidden="true" />;
}
