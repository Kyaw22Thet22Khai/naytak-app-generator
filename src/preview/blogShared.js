/** Shared non-component helpers for the blog preview (fast-refresh safe). */

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function postSlug(post, i) {
  const s = (post.title || `post-${i + 1}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return s || `post-${i + 1}`;
}

/** Posts sorted newest-first with slugs and original indexes attached. */
export function orderedPosts(model) {
  return model.posts
    .map((p, i) => ({ ...p, slug: postSlug(p, i), index: i }))
    .reverse();
}
