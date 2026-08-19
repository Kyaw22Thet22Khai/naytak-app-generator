import { getLandingDesignTokens } from "../model/landing.js";
import { ICONS } from "../data/websiteDesign.js";
import "./landing.css";

function FeatureIcon({ id }) {
  const icon = ICONS.find((i) => i.id === id) || ICONS[0];
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const CONTACT_ICONS = {
  mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6",
  phone:
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  pin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z",
};

function ContactIcon({ d }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const clamp = (arr) => (arr && arr.length ? arr : []);

/**
 * Landing page preview — one responsive page whose layout is driven by the
 * template class (.ln--centered | .ln--split | .ln--dark) and the shared
 * design tokens in getLandingDesignTokens(). Sections can be toggled on/off.
 */
export default function LandingSite({ model }) {
  const tokens = getLandingDesignTokens(model.design);
  const { meta, hero, ctaBand } = model;
  const on = model.sections.enabled;
  const heroImage = hero.imageDataUrl || hero.imageUrl || "";

  const nav = [
    on.features && ["features", "Features"],
    on.pricing && ["pricing", "Pricing"],
    on.faq && ["faq", "FAQ"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  return (
    <div className={`ln ln--${model.design.template}`} style={tokens}>
      <nav className="ln-nav" aria-label="Primary">
        <a className="ln-brand" href="#ln-top">
          {meta.siteName || "Your product"}
        </a>
        <div className="ln-nav-links">
          {nav.map(([id, label]) => (
            <a key={id} className="ln-nav-link" href={`#ln-${id}`}>
              {label}
            </a>
          ))}
        </div>
        <a className="ln-btn ln-btn--primary ln-nav-cta" href="#ln-cta">
          {hero.primaryCta || "Get started"}
        </a>
      </nav>

      <main id="ln-top">
        {on.hero && (
          <header className="ln-hero">
            <div className="ln-container ln-hero-inner">
              <div className="ln-hero-copy">
                <p className="ln-kicker">
                  {meta.tagline || "Your tagline goes here"}
                </p>
                <h1 className="ln-hero-title">{hero.heading}</h1>
                <p className="ln-hero-sub">{hero.subheading}</p>
                <div className="ln-hero-actions">
                  <a
                    className="ln-btn ln-btn--primary"
                    href={hero.primaryCtaUrl || "#ln-cta"}>
                    {hero.primaryCta || "Get started"}
                  </a>
                  <a
                    className="ln-btn ln-btn--ghost"
                    href={hero.secondaryCtaUrl || "#ln-features"}>
                    {hero.secondaryCta || "Learn more"}
                  </a>
                </div>
              </div>
              {heroImage && (
                <div className="ln-hero-media">
                  <img src={heroImage} alt="" />
                </div>
              )}
            </div>
          </header>
        )}

        {on.features && clamp(model.features).length > 0 && (
          <section className="ln-section" id="ln-features">
            <div className="ln-container">
              <h2 className="ln-section-title">Features</h2>
              <div className="ln-features">
                {clamp(model.features).map((f, i) => (
                  <article className="ln-feature" key={i}>
                    <span className="ln-feature-icon">
                      <FeatureIcon id={f.icon} />
                    </span>
                    <h3>{f.title}</h3>
                    <p>{f.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {on.pricing && clamp(model.pricing.plans).length > 0 && (
          <section className="ln-section ln-section--surface" id="ln-pricing">
            <div className="ln-container">
              <h2 className="ln-section-title">{model.pricing.heading}</h2>
              <div className="ln-plans">
                {clamp(model.pricing.plans).map((p, i) => (
                  <article
                    className={`ln-plan${p.highlighted ? " is-hot" : ""}`}
                    key={i}>
                    <h3 className="ln-plan-name">{p.name}</h3>
                    <div className="ln-plan-price">
                      <span>{p.price || "$0"}</span>
                      {p.period && <em>{p.period}</em>}
                    </div>
                    <ul className="ln-plan-features">
                      {clamp(p.features).map((f, j) => (
                        <li key={j}>{f}</li>
                      ))}
                    </ul>
                    <a className="ln-btn ln-btn--block" href="#ln-cta">
                      {p.cta || "Choose plan"}
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {on.faq && clamp(model.faq).length > 0 && (
          <section className="ln-section" id="ln-faq">
            <div className="ln-container ln-container--narrow">
              <h2 className="ln-section-title">Frequently asked questions</h2>
              <div className="ln-faq">
                {clamp(model.faq).map((f, i) => (
                  <details className="ln-faq-item" key={i} open={i === 0}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {on.contact && (
          <section className="ln-section ln-section--surface" id="ln-contact">
            <div className="ln-container ln-container--narrow">
              <h2 className="ln-section-title">{model.contact.heading}</h2>
              {model.contact.subheading && (
                <p className="ln-lead">{model.contact.subheading}</p>
              )}
              <div className="ln-contact">
                {model.contact.email && (
                  <a
                    className="ln-contact-item"
                    href={`mailto:${model.contact.email}`}>
                    <span className="ln-contact-icon">
                      <ContactIcon d={CONTACT_ICONS.mail} />
                    </span>
                    <strong>Email</strong>
                    <span>{model.contact.email}</span>
                  </a>
                )}
                {model.contact.phone && (
                  <div className="ln-contact-item">
                    <span className="ln-contact-icon">
                      <ContactIcon d={CONTACT_ICONS.phone} />
                    </span>
                    <strong>Phone</strong>
                    <span>{model.contact.phone}</span>
                  </div>
                )}
                {model.contact.location && (
                  <div className="ln-contact-item">
                    <span className="ln-contact-icon">
                      <ContactIcon d={CONTACT_ICONS.pin} />
                    </span>
                    <strong>Location</strong>
                    <span>{model.contact.location}</span>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {on.cta && (
          <section className="ln-cta" id="ln-cta">
            <div className="ln-container ln-cta-inner">
              <h2>{ctaBand.heading}</h2>
              {ctaBand.subheading && <p>{ctaBand.subheading}</p>}
              <a
                className="ln-btn ln-btn--light"
                href={ctaBand.buttonUrl || "#ln-top"}>
                {ctaBand.button || "Get started"}
              </a>
            </div>
          </section>
        )}
      </main>

      <footer className="ln-footer">
        <span>{model.footer.text}</span>
      </footer>
    </div>
  );
}
