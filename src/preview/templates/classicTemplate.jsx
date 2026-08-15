import { useState } from "react";
import {
  IconClose,
  IconMail,
  IconMapPin,
  IconMenu,
  IconPhone,
} from "naytak-react-ui";
import { getDesignTokens } from "../../model/portfolio.js";
import { sectionVars } from "../sectionTheme.js";
import { Avatar, SocialLinks } from "../shared.jsx";
import "../portfolioPreview.css";

/** Classic template — centered hero + single-column sections. */
export default function ClassicTemplate({ model }) {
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
    <h2 className="pf-section-title" id={id}>
      {label}
    </h2>
  );

  return (
    <div className="pf" style={{ ...tokens, ...sectionVars(model) }}>
      <nav className="pf-nav" aria-label="Primary">
        <a
          className="pf-brand"
          href="#pf-hero"
          onClick={() => setNavOpen(false)}>
          {profile.name || "Portfolio"}
        </a>
        <button
          type="button"
          className="pf-nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((open) => !open)}>
          {navOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
        </button>
        <div className={`pf-links${navOpen ? " open" : ""}`}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#pf-${id}`} onClick={() => setNavOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      <header
        className={`pf-hero${
          profile.bannerDataUrl || profile.bannerUrl ? " pf-hero--banner" : ""
        }`}
        id="pf-hero">
        {(profile.bannerDataUrl || profile.bannerUrl) && (
          <div
            className="pf-hero-cover"
            aria-hidden="true"
            style={{
              backgroundImage: `url(${
                profile.bannerDataUrl || profile.bannerUrl
              })`,
            }}
          />
        )}
        <div className="pf-hero-inner">
          <Avatar
            name={profile.name}
            src={profile.avatarDataUrl || profile.avatarUrl}
            className="pf-avatar"
            fallbackClassName="pf-avatar pf-avatar-fallback"
          />
          <h1 className="pf-name">{profile.name || "Your Name"}</h1>
          <p className="pf-title">{profile.title || "Your role"}</p>
          {profile.tagline && <p className="pf-tagline">{profile.tagline}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="pf-socials"
            itemClass="pf-social"
          />
          <div className="pf-actions">
            {profile.resumeUrl && (
              <a
                className="pf-btn"
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer">
                Resume
              </a>
            )}
            {profile.email && (
              <a
                className="pf-btn pf-btn-ghost"
                href={`mailto:${profile.email}`}>
                Email me
              </a>
            )}
          </div>
        </div>
      </header>

      {on.about && profile.about && (
        <section className="pf-section" id="pf-about">
          <div className="pf-container">
            {title("about", "About")}
            <p className="pf-about">{profile.about}</p>
          </div>
        </section>
      )}

      {on.skills && model.skills.length > 0 && (
        <section className="pf-section" id="pf-skills">
          <div className="pf-container">
            {title("skills", "Skills")}
            <div className="pf-skills">
              {model.skills.map((s, i) => (
                <div className="pf-skill" key={i}>
                  <div className="pf-skill-top">
                    <span>{s.name}</span>
                    <span>{Math.round(s.level)}%</span>
                  </div>
                  <div className="pf-skill-bar">
                    <div
                      className="pf-skill-fill"
                      style={{
                        width: `${Math.max(0, Math.min(100, s.level))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {on.projects && model.projects.length > 0 && (
        <section className="pf-section" id="pf-projects">
          <div className="pf-container">
            {title("projects", "Selected Work")}
            <div className="pf-projects">
              {model.projects.map((p, i) => (
                <article className="pf-card" key={i}>
                  <div className="pf-card-body">
                    <h3>{p.title || "Untitled"}</h3>
                    <p>{p.description}</p>
                    {p.tech.length > 0 && (
                      <div className="pf-tags">
                        {p.tech.map((t, j) => (
                          <span className="pf-tag" key={j}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    {(p.liveUrl || p.repoUrl) && (
                      <div className="pf-card-links">
                        {p.liveUrl && (
                          <a
                            className="pf-card-link"
                            href={p.liveUrl}
                            target="_blank"
                            rel="noreferrer">
                            Live ↗
                          </a>
                        )}
                        {p.repoUrl && (
                          <a
                            className="pf-card-link"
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
          </div>
        </section>
      )}

      {on.experience && model.experience.length > 0 && (
        <section className="pf-section" id="pf-experience">
          <div className="pf-container">
            {title("experience", "Experience")}
            <div className="pf-timeline">
              {model.experience.map((e, i) => (
                <article className="pf-tl-item" key={i}>
                  <div className="pf-tl-dot" />
                  <div className="pf-card pf-tl-content">
                    <div className="pf-tl-head">
                      <h3>{e.role || "Role"}</h3>
                      {e.period && (
                        <span className="pf-period">{e.period}</span>
                      )}
                    </div>
                    {e.company && <p className="pf-company">{e.company}</p>}
                    {e.bullets.length > 0 && (
                      <ul>
                        {e.bullets.map((b, j) => (
                          <li key={j}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {on.education && model.education.length > 0 && (
        <section className="pf-section" id="pf-education">
          <div className="pf-container">
            {title("education", "Education")}
            <div className="pf-education">
              {model.education.map((e, i) => (
                <div className="pf-card pf-edu" key={i}>
                  <div className="pf-edu-head">
                    <h3>{e.degree || "Degree"}</h3>
                    {e.year && <span className="pf-period">{e.year}</span>}
                  </div>
                  {e.school && <p className="pf-company">{e.school}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {on.contact && (
        <section className="pf-section" id="pf-contact">
          <div className="pf-container">
            {title("contact", "Get in touch")}
            <div className="pf-contact">
              {profile.email && (
                <a className="pf-contact-item" href={`mailto:${profile.email}`}>
                  <IconMail size={16} /> {profile.email}
                </a>
              )}
              {profile.phone && (
                <span className="pf-contact-item">
                  <IconPhone size={16} /> {profile.phone}
                </span>
              )}
              {profile.location && (
                <span className="pf-contact-item">
                  <IconMapPin size={16} /> {profile.location}
                </span>
              )}
            </div>
            <SocialLinks
              socials={model.socials}
              listClass="pf-socials"
              itemClass="pf-social"
            />
          </div>
        </section>
      )}

      <footer className="pf-footer">
        © {new Date().getFullYear()} {profile.name || "Portfolio"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
