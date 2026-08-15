import { useState } from "react";
import { IconClose, IconMenu } from "naytak-react-ui";
import { getDesignTokens } from "../../model/portfolio.js";
import { sectionVars } from "../sectionTheme.js";
import { Banner, SocialLinks } from "../shared.jsx";
import "../portfolioShowcase.css";

/** Showcase template — bold editorial hero + image-led project cards. */
export default function ShowcaseTemplate({ model }) {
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

  const title = (id, label) => (
    <h2 className="pfsh-section-title" id={id}>
      {label}
    </h2>
  );

  return (
    <div className="pfsh" style={{ ...tokens, ...sectionVars(model) }}>
      <nav className="pfsh-nav" aria-label="Primary">
        <a
          className="pfsh-brand"
          href="#pfsh-hero"
          onClick={() => setNavOpen(false)}>
          {profile.name || "Portfolio"}
        </a>
        <button
          type="button"
          className="pfsh-nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((open) => !open)}>
          {navOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
        </button>
        <div className={`pfsh-links${navOpen ? " open" : ""}`}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#pfsh-${id}`} onClick={() => setNavOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      <header className="pfsh-hero" id="pfsh-hero">
        <Banner
          src={profile.bannerDataUrl || profile.bannerUrl}
          className="pfsh-banner"
        />
        <div className="pfsh-hero-inner">
          <p className="pfsh-eyebrow">Hello, I&apos;m</p>
          <h1 className="pfsh-name">{profile.name || "Your Name"}</h1>
          <p className="pfsh-role">{profile.title || "Your role"}</p>
          {profile.tagline && <p className="pfsh-tagline">{profile.tagline}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="pfsh-socials"
            itemClass="pfsh-social"
          />
          <div className="pfsh-actions">
            {profile.resumeUrl && (
              <a
                className="pfsh-btn"
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer">
                Resume
              </a>
            )}
            {profile.email && (
              <a
                className="pfsh-btn pfsh-btn-ghost"
                href={`mailto:${profile.email}`}>
                Email me
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="pfsh-main">
        {on.about && profile.about && (
          <section className="pfsh-section" id="pfsh-about">
            {title("about", "About")}
            <p className="pfsh-about">{profile.about}</p>
          </section>
        )}

        {on.skills && model.skills.length > 0 && (
          <section className="pfsh-section" id="pfsh-skills">
            {title("skills", "Skills")}
            <div className="pfsh-pills">
              {model.skills.map((s, i) => (
                <span className="pfsh-pill" key={i}>
                  {s.name}
                  <em>{Math.round(s.level)}%</em>
                </span>
              ))}
            </div>
          </section>
        )}

        {on.projects && model.projects.length > 0 && (
          <section className="pfsh-section" id="pfsh-projects">
            {title("projects", "Selected Work")}
            <div className="pfsh-projects">
              {model.projects.map((p, i) => (
                <article className="pfsh-card" key={i}>
                  {p.imageDataUrl || p.imageUrl ? (
                    <img
                      className="pfsh-card-img"
                      src={p.imageDataUrl || p.imageUrl}
                      alt={p.title || "Project"}
                    />
                  ) : (
                    <div
                      className="pfsh-card-img pfsh-card-img--fallback"
                      aria-hidden="true"
                    />
                  )}
                  <div className="pfsh-card-body">
                    <h3>{p.title || "Untitled"}</h3>
                    <p>{p.description}</p>
                    {p.tech.length > 0 && (
                      <div className="pfsh-tags">
                        {p.tech.map((t, j) => (
                          <span className="pfsh-tag" key={j}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    {(p.liveUrl || p.repoUrl) && (
                      <div className="pfsh-card-links">
                        {p.liveUrl && (
                          <a
                            className="pfsh-link"
                            href={p.liveUrl}
                            target="_blank"
                            rel="noreferrer">
                            Live ↗
                          </a>
                        )}
                        {p.repoUrl && (
                          <a
                            className="pfsh-link"
                            href={p.repoUrl}
                            target="_blank"
                            rel="noreferrer">
                            Code ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {on.experience && model.experience.length > 0 && (
          <section className="pfsh-section" id="pfsh-experience">
            {title("experience", "Experience")}
            <div className="pfsh-roles">
              {model.experience.map((e, i) => (
                <div className="pfsh-role" key={i}>
                  <div className="pfsh-role-head">
                    <h3>{e.role || "Role"}</h3>
                    {e.period && (
                      <span className="pfsh-period">{e.period}</span>
                    )}
                  </div>
                  {e.company && <p className="pfsh-company">{e.company}</p>}
                  {e.bullets.length > 0 && (
                    <ul>
                      {e.bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {on.education && model.education.length > 0 && (
          <section className="pfsh-section" id="pfsh-education">
            {title("education", "Education")}
            <div className="pfsh-roles">
              {model.education.map((ed, i) => (
                <div className="pfsh-role" key={i}>
                  <h3>{ed.degree || "Degree"}</h3>
                  {ed.school && (
                    <p className="pfsh-company">
                      {ed.school}
                      {ed.year ? ` · ${ed.year}` : ""}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {on.contact && (
          <section className="pfsh-section pfsh-contact" id="pfsh-contact">
            {title("contact", "Get in touch")}
            <div className="pfsh-contact-items">
              {profile.email && (
                <a
                  className="pfsh-link pfsh-email"
                  href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              )}
              {profile.phone && <span>{profile.phone}</span>}
              {profile.location && <span>{profile.location}</span>}
            </div>
            <SocialLinks
              socials={model.socials}
              listClass="pfsh-socials"
              itemClass="pfsh-social"
            />
          </section>
        )}
      </main>

      <footer className="pfsh-footer">
        © {new Date().getFullYear()} {profile.name || "Portfolio"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
