import { useState } from "react";
import { IconClose, IconMenu } from "naytak-react-ui";
import { getDesignTokens } from "../../model/portfolio.js";
import { sectionVars } from "../sectionTheme.js";
import { Banner, SocialLinks } from "../shared.jsx";
import "../portfolioMinimal.css";

/** Minimal template — typography-first, no cards, generous whitespace. */
export default function MinimalTemplate({ model }) {
  const tokens = getDesignTokens(model.design);
  const { profile, sections } = model;
  const on = sections.enabled;
  const [navOpen, setNavOpen] = useState(false);

  const nav = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  return (
    <div className="pfmn" style={{ ...tokens, ...sectionVars(model) }}>
      <nav className="pfmn-nav" aria-label="Primary">
        <a
          className="pfmn-brand"
          href="#pfmn-hero"
          onClick={() => setNavOpen(false)}>
          {profile.name || "Portfolio"}
        </a>
        <button
          type="button"
          className="pfmn-nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((open) => !open)}>
          {navOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
        </button>
        <div className={`pfmn-links${navOpen ? " open" : ""}`}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#pfmn-${id}`} onClick={() => setNavOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      <header className="pfmn-hero" id="pfmn-hero">
        <Banner
          src={profile.bannerDataUrl || profile.bannerUrl}
          className="pfmn-banner"
        />
        <h1 className="pfmn-name">{profile.name || "Your Name"}</h1>
        <p className="pfmn-role">{profile.title || "Your role"}</p>
        {profile.tagline && <p className="pfmn-tagline">{profile.tagline}</p>}
        <SocialLinks
          socials={model.socials}
          listClass="pfmn-socials"
          itemClass="pfmn-social"
        />
      </header>

      <main className="pfmn-main">
        {on.about && profile.about && (
          <section className="pfmn-section" id="pfmn-about">
            <h2 className="pfmn-section-title">About</h2>
            <p className="pfmn-text">{profile.about}</p>
          </section>
        )}

        {on.skills && model.skills.length > 0 && (
          <section className="pfmn-section" id="pfmn-skills">
            <h2 className="pfmn-section-title">Skills</h2>
            <div className="pfmn-skills">
              {model.skills.map((s, i) => (
                <span className="pfmn-skill" key={i}>
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {on.projects && model.projects.length > 0 && (
          <section className="pfmn-section" id="pfmn-projects">
            <h2 className="pfmn-section-title">Work</h2>
            <div className="pfmn-projects">
              {model.projects.map((p, i) => (
                <article className="pfmn-project" key={i}>
                  <div className="pfmn-project-head">
                    <h3>{p.title || "Untitled"}</h3>
                    {p.tech.length > 0 && (
                      <span className="pfmn-meta">{p.tech.join(" · ")}</span>
                    )}
                  </div>
                  <p className="pfmn-text">{p.description}</p>
                  {(p.liveUrl || p.repoUrl) && (
                    <div className="pfmn-links">
                      {p.liveUrl && (
                        <a
                          className="pfmn-link"
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer">
                          Live ↗
                        </a>
                      )}
                      {p.repoUrl && (
                        <a
                          className="pfmn-link"
                          href={p.repoUrl}
                          target="_blank"
                          rel="noreferrer">
                          Code ↗
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {on.experience && model.experience.length > 0 && (
          <section className="pfmn-section" id="pfmn-experience">
            <h2 className="pfmn-section-title">Experience</h2>
            <div className="pfmn-list">
              {model.experience.map((e, i) => (
                <div className="pfmn-row" key={i}>
                  <div className="pfmn-row-main">
                    <h3 className="pfmn-row-title">{e.role || "Role"}</h3>
                    {e.company && <p className="pfmn-meta">{e.company}</p>}
                  </div>
                  {e.period && (
                    <span className="pfmn-meta pfmn-period">{e.period}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {on.education && model.education.length > 0 && (
          <section className="pfmn-section" id="pfmn-education">
            <h2 className="pfmn-section-title">Education</h2>
            <div className="pfmn-list">
              {model.education.map((ed, i) => (
                <div className="pfmn-row" key={i}>
                  <div className="pfmn-row-main">
                    <h3 className="pfmn-row-title">{ed.degree || "Degree"}</h3>
                    {ed.school && <p className="pfmn-meta">{ed.school}</p>}
                  </div>
                  {ed.year && (
                    <span className="pfmn-meta pfmn-period">{ed.year}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {on.contact && (
          <section className="pfmn-section" id="pfmn-contact">
            <h2 className="pfmn-section-title">Contact</h2>
            {profile.email && (
              <a className="pfmn-email" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            )}
          </section>
        )}
      </main>

      <footer className="pfmn-footer">
        © {new Date().getFullYear()} {profile.name || "Portfolio"}.
      </footer>
    </div>
  );
}
