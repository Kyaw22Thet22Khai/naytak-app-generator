/** Shared React components for the blog preview. */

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
