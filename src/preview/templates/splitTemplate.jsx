import { IconMail, IconMapPin, IconPhone } from "naytak-react-ui";
import { getDesignTokens } from "../../model/portfolio.js";
import { sectionVars } from "../sectionTheme.js";
import { Avatar, Banner, SocialLinks } from "../shared.jsx";
import "../portfolioSplit.css";

/** Split template — profile sidebar + content column. */
export default function SplitTemplate({ model }) {
  const tokens = getDesignTokens(model.design);
  const { profile, sections } = model;
  const on = sections.enabled;

  const nav = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  const title = (id, label) => (
    <h2 className="pfs-section-title" id={id}>
      {label}
    </h2>
  );

  return (
    <div className="pfs" style={{ ...tokens, ...sectionVars(model) }}>
      <Banner
        src={profile.bannerDataUrl || profile.bannerUrl}
        className="pfs-banner"
      />
      <div className="pfs-layout">
        <aside className="pfs-sidebar">
          <Avatar
            name={profile.name}
            src={profile.avatarDataUrl || profile.avatarUrl}
            className="pfs-avatar"
            fallbackClassName="pfs-avatar pfs-avatar-fallback"
          />
          <h1 className="pfs-name">{profile.name || "Your Name"}</h1>
          <p className="pfs-role">{profile.title || "Your role"}</p>
          {profile.tagline && <p className="pfs-tagline">{profile.tagline}</p>}
          <SocialLinks
            socials={model.socials}
            listClass="pfs-socials"
            itemClass="pfs-social"
          />
          <nav className="pfs-nav" aria-label="Primary">
            {nav.map(([id, label]) => (
              <a key={id} href={`#pfs-${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="pfs-meta">
            {profile.email && (
              <a className="pfs-meta-item" href={`mailto:${profile.email}`}>
                <IconMail size={15} /> {profile.email}
              </a>
            )}
            {profile.phone && (
              <span className="pfs-meta-item">
                <IconPhone size={15} /> {profile.phone}
              </span>
            )}
            {profile.location && (
              <span className="pfs-meta-item">
                <IconMapPin size={15} /> {profile.location}
              </span>
            )}
          </div>
        </aside>

        <main className="pfs-main">
          {on.about && profile.about && (
            <section className="pfs-section" id="pfs-about">
              {title("about", "About")}
              <p className="pfs-about">{profile.about}</p>
            </section>
          )}

          {on.skills && model.skills.length > 0 && (
            <section className="pfs-section" id="pfs-skills">
              {title("skills", "Skills")}
              <div className="pfs-skills">
                {model.skills.map((s, i) => (
                  <div className="pfs-skill" key={i}>
                    <div className="pfs-skill-top">
                      <span>{s.name}</span>
                      <span>{Math.round(s.level)}%</span>
                    </div>
                    <div className="pfs-skill-bar">
                      <div
                        className="pfs-skill-fill"
                        style={{
                          width: `${Math.max(0, Math.min(100, s.level))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {on.projects && model.projects.length > 0 && (
            <section className="pfs-section" id="pfs-projects">
              {title("projects", "Selected Work")}
              <div className="pfs-projects">
                {model.projects.map((p, i) => (
                  <article className="pfs-card" key={i}>
                    <h3>{p.title || "Untitled"}</h3>
                    <p>{p.description}</p>
                    {p.tech.length > 0 && (
                      <div className="pfs-tags">
                        {p.tech.map((t, j) => (
                          <span className="pfs-tag" key={j}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    {(p.liveUrl || p.repoUrl) && (
                      <div className="pfs-card-links">
                        {p.liveUrl && (
                          <a
                            className="pfs-link"
                            href={p.liveUrl}
                            target="_blank"
                            rel="noreferrer">
                            Live ↗
                          </a>
                        )}
                        {p.repoUrl && (
                          <a
                            className="pfs-link"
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
            <section className="pfs-section" id="pfs-experience">
              {title("experience", "Experience")}
              <div className="pfs-timeline">
                {model.experience.map((e, i) => (
                  <div className="pfs-tl-item" key={i}>
                    <div className="pfs-tl-dot" />
                    <div className="pfs-tl-card">
                      <div className="pfs-tl-head">
                        <h3>{e.role || "Role"}</h3>
                        {e.period && (
                          <span className="pfs-period">{e.period}</span>
                        )}
                      </div>
                      {e.company && <p className="pfs-company">{e.company}</p>}
                      {e.bullets.length > 0 && (
                        <ul>
                          {e.bullets.map((b, j) => (
                            <li key={j}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {on.education && model.education.length > 0 && (
            <section className="pfs-section" id="pfs-education">
              {title("education", "Education")}
              <div className="pfs-education">
                {model.education.map((e, i) => (
                  <div className="pfs-edu" key={i}>
                    <h3>{e.degree || "Degree"}</h3>
                    {e.school && <p className="pfs-company">{e.school}</p>}
                    {e.year && <span className="pfs-period">{e.year}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {on.contact && (
            <section className="pfs-section" id="pfs-contact">
              {title("contact", "Get in touch")}
              <div className="pfs-contact">
                {profile.email && (
                  <a className="pfs-link" href={`mailto:${profile.email}`}>
                    ✉ {profile.email}
                  </a>
                )}
                {profile.phone && (
                  <span className="pfs-contact-item">☎ {profile.phone}</span>
                )}
                {profile.location && (
                  <span className="pfs-contact-item">⌖ {profile.location}</span>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      <footer className="pfs-footer">
        © {new Date().getFullYear()} {profile.name || "Portfolio"}. Built with
        Naytak App Generator.
      </footer>
    </div>
  );
}
