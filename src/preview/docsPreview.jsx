import { useEffect, useMemo, useRef, useState } from "react";
import {
  getDocsDesignTokens,
  markdownToHtml,
  flattenDocs,
} from "../model/docs.js";
import { ICONS } from "../data/websiteDesign.js";
import "./docs.css";

function CatIcon({ id }) {
  const icon = ICONS.find((i) => i.id === id) || ICONS[0];
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const clampIndex = (i, len) => Math.min(Math.max(i, 0), Math.max(len - 1, 0));

/**
 * Docs preview — a multi-article knowledge base with client-side
 * navigation, search, table of contents, and prev/next. The generated
 * site mirrors this behaviour with a small amount of vanilla JS.
 */
export default function DocsSite({ model }) {
  const tokens = getDocsDesignTokens(model.design);
  const flat = useMemo(
    () => flattenDocs(model).map((entry, idx) => ({ ...entry, idx })),
    [model],
  );
  const [current, setCurrent] = useState(0);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toc, setToc] = useState([]);
  const bodyRef = useRef(null);

  const active = flat[clampIndex(current, flat.length)];
  const categories = model.categories;

  const q = query.trim().toLowerCase();
  const results =
    q && model.search.enabled
      ? flat.filter(({ article }) =>
          [article.title, article.excerpt, article.content]
            .join(" ")
            .toLowerCase()
            .includes(q),
        )
      : [];

  // Rebuild the table of contents whenever the article changes.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const headings = Array.from(el.querySelectorAll("h2, h3")).map((h) => ({
      level: h.tagName.toLowerCase(),
      text: h.textContent,
    }));
    setToc(headings);
  }, [current, active?.article?.content]);

  const openArticle = (i) => {
    setCurrent(clampIndex(i, flat.length));
    setQuery("");
    setMenuOpen(false);
  };

  const scrollToHeading = (i) => {
    const nodes = bodyRef.current?.querySelectorAll("h2, h3");
    nodes?.[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Cumulative article offset per category, so nav items map to flat indices.
  const catOffsets = useMemo(() => {
    const lens = categories.map((cat) => (cat.articles || []).length);
    return lens.map((_, i) => lens.slice(0, i).reduce((n, x) => n + x, 0));
  }, [categories]);

  const navList = categories.map((cat, c) => {
    const items = (cat.articles || []).map((a, i) => {
      const idx = catOffsets[c] + i;
      const isActive = idx === clampIndex(current, flat.length);
      return (
        <li key={i}>
          <button
            type="button"
            className={`dc-nav-link${isActive ? " active" : ""}`}
            onClick={() => openArticle(idx)}>
            {a.title}
          </button>
        </li>
      );
    });
    return (
      <div className="dc-nav-cat" key={c}>
        <div className="dc-nav-cat-head">
          <CatIcon id={cat.icon} />
          <span>{cat.name}</span>
        </div>
        <ul>{items}</ul>
      </div>
    );
  });

  const searchBox = (
    <div className="dc-search">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z" />
      </svg>
      <input
        type="search"
        placeholder="Search docs…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search documentation"
      />
      {query && model.search.enabled && (
        <div className="dc-search-results">
          {results.length ? (
            results.slice(0, 8).map(({ idx, article, cat }, i) => (
              <button key={i} type="button" onClick={() => openArticle(idx)}>
                <strong>{article.title}</strong>
                <span>{cat.name}</span>
              </button>
            ))
          ) : (
            <div className="dc-search-empty">No results found</div>
          )}
        </div>
      )}
    </div>
  );

  const prevNext =
    model.prevNext.enabled && flat.length > 1 ? (
      <nav className="dc-pager" aria-label="Article navigation">
        {current > 0 ? (
          <button
            type="button"
            className="dc-pager-prev"
            onClick={() => openArticle(current - 1)}>
            <small>← Previous</small>
            <strong>{flat[current - 1].article.title}</strong>
          </button>
        ) : (
          <span />
        )}
        {current < flat.length - 1 ? (
          <button
            type="button"
            className="dc-pager-next"
            onClick={() => openArticle(current + 1)}>
            <small>Next →</small>
            <strong>{flat[current + 1].article.title}</strong>
          </button>
        ) : (
          <span />
        )}
      </nav>
    ) : null;

  const articleBody = active ? (
    <article className="dc-article">
      <header className="dc-article-head">
        <h1>{active.article.title}</h1>
        <p className="dc-article-meta">
          <span>{active.cat.name}</span>
          {active.article.updated && (
            <span>· Updated {active.article.updated}</span>
          )}
        </p>
      </header>
      <div
        className="dc-body"
        ref={bodyRef}
        dangerouslySetInnerHTML={{
          __html: markdownToHtml(active.article.content),
        }}
      />
    </article>
  ) : (
    <div className="dc-empty">Add articles to get started.</div>
  );

  const tocPanel =
    model.toc.enabled && toc.length > 0 ? (
      <nav className="dc-toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          {toc.map((h, i) => (
            <li key={i}>
              <button
                type="button"
                className={`dc-toc-link dc-toc-${h.level}`}
                onClick={() => scrollToHeading(i)}>
                {h.text}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    ) : null;

  return (
    <div className={`dc dc--${model.design.template}`} style={tokens}>
      <header className="dc-topbar">
        <div className="dc-topbar-inner">
          {model.design.template !== "minimal" && (
            <button
              type="button"
              className="dc-menu-toggle"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle navigation">
              <span />
              <span />
              <span />
              {model.design.template === "topnav" && <em>Browse</em>}
            </button>
          )}
          <a className="dc-brand" href="#dc-top" onClick={() => openArticle(0)}>
            {model.meta.title || "Docs"}
          </a>
          {model.search.enabled && (
            <div className="dc-search-wrap">{searchBox}</div>
          )}
        </div>
      </header>

      {model.design.template === "sidebar" && (
        <aside className={`dc-side${menuOpen ? " open" : ""}`}>{navList}</aside>
      )}

      {model.design.template === "topnav" && (
        <div className={`dc-browse${menuOpen ? " open" : ""}`}>
          <div className="dc-browse-panel">{navList}</div>
        </div>
      )}

      <div className="dc-layout" id="dc-top">
        <main className="dc-main">
          <div className="dc-article-wrap">
            {articleBody}
            {tocPanel}
          </div>
          {prevNext}
        </main>
      </div>

      <footer className="dc-footer">
        <span>{model.footer.text}</span>
      </footer>
    </div>
  );
}
