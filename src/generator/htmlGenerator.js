import { getDesignTokens, defaultPortfolio } from "../model/portfolio.js";
import { buildSeoMeta } from "./seoMeta.js";
import { FONTS } from "../data/design.js";

/**
 * Turn a portfolio requirement model into ready-to-run source files.
 * Output target #1: a single self-contained index.html (zero dependencies,
 * hostable on any static host). Future targets (React, etc.) implement the
 * same `generate(model) -> { [path]: content }` contract.
 */

/** Minimal HTML-escape for user-provided strings. */
function esc(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function attrHref(url) {
  const clean = (url || "").trim();
  return esc(clean);
}

const SVG = {
  github:
    '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
  linkedin:
    '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>',
  twitter:
    '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  instagram:
    '<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>',
  facebook:
    '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>',
  youtube:
    '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>',
  dribbble:
    '<path d="M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.288zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z"/>',
  behance:
    '<path d="M7.463.13a6.7 6.7 0 0 1 4.29 1.325 4.47 4.47 0 0 1 1.55 3.56 4.22 4.22 0 0 1-1.1 3.05 4.87 4.87 0 0 1 1.39 1.04 4.55 4.55 0 0 1 1.04 3.1 5.43 5.43 0 0 1-1.62 4.11 6.12 6.12 0 0 1-4.29 1.42H.5V.28l6.96-.15zM6.7 5.49c0-2.32-1.45-2.2-3.2-2.21v4.44c1.92 0 3.2-.3 3.2-2.23zM3.5 9.13v5.14c2.21 0 3.61-.42 3.61-2.61 0-2.25-1.38-2.53-3.61-2.53zm13.58-1.3c3.45.2 5 2 5 5.35a7 7 0 0 1-5.42 6.69 8.66 8.66 0 0 1-2.44.26h-6.18a4.48 4.48 0 0 1-2.32-.6 5.54 5.54 0 0 1-1.53-1.42 6 6 0 0 1-.84-1.88 9 9 0 0 1-.19-1.85c0-2.41 1-4.5 3.13-5.45a4.85 4.85 0 0 1-1.63-1.79 4.58 4.58 0 0 1-.58-2.37 5.2 5.2 0 0 1 1.02-3.35A4.77 4.77 0 0 1 11.12.12a8.56 8.56 0 0 1 2.33.23 5.47 5.47 0 0 1 2.77 1.74 3.84 3.84 0 0 1 .82 2.34 4.49 4.49 0 0 1-.4 2.12c-.1.23-.36.76-.77 1.34.18.14.36.32.54.52a4.7 4.7 0 0 1 1.31 2.9zM11.22 2.28a3.19 3.19 0 0 0-2 .58 2 2 0 0 0-.74 1.68 2 2 0 0 0 .68 1.63 3.16 3.16 0 0 0 2.06.57h.03a3.03 3.03 0 0 0 1.89-.56 1.92 1.92 0 0 0 .7-1.58 2 2 0 0 0-.72-1.6 3.06 3.06 0 0 0-1.9-.72zM16.3 12.9a3.65 3.65 0 0 0-.4-2 2.2 2.2 0 0 0-1.09-.89 4.6 4.6 0 0 0-1.87-.34 3.26 3.26 0 0 0-1.75.44 2.78 2.78 0 0 0-1.13 1.27 4.8 4.8 0 0 0-.45 2 9.15 9.15 0 0 0 .08 1.13 2.52 2.52 0 0 0 .37 1 1.89 1.89 0 0 0 .66.6 3.48 3.48 0 0 0 .92.32c.3.06.64.09 1 .09a4.61 4.61 0 0 0 2.43-.58 2.13 2.13 0 0 0 1.12-1.35 3.7 3.7 0 0 0 .11-.59zM24 12.13a1.47 1.47 0 0 0-.55-1.18 3 3 0 0 0-1.52-.4h-4.24a6 6 0 0 1 1.36-1.31 3.52 3.52 0 0 1 1.9-.5 3.18 3.18 0 0 1 1.47.3 2.55 2.55 0 0 1 .94.79 1.72 1.72 0 0 1 .32.61l2.12-.6a4.13 4.13 0 0 0-1.13-1.94 5.68 5.68 0 0 0-2-1.16 7.53 7.53 0 0 0-2.46-.4 6.85 6.85 0 0 0-2.29.38 5.6 5.6 0 0 0-1.76 1 4.47 4.47 0 0 0-1.14 1.53 4.92 4.92 0 0 0-.41 2.02 4.69 4.69 0 0 0 .42 2 4.24 4.24 0 0 0 1.14 1.47 5 5 0 0 0 1.65.9 6.72 6.72 0 0 0 2 .3 6.06 6.06 0 0 0 2.08-.34 4.87 4.87 0 0 0 1.57-.95 4.24 4.24 0 0 0 1-1.46 4.82 4.82 0 0 0 .35-1.81z"/>',
  codepen:
    '<path d="M12 0 1.75 6.75v10.5L12 24l10.25-6.75V6.75L12 0zm6.47 9.26L12 13.73l-6.47-4.47L12 4.7l6.47 4.56zM8.5 14.36l-4.75 3.28V11.6l4.75 3.28v-.52zM4.96 11.13v3.42l-2.3-1.59 2.3-1.83zM4.08 9.4l3.26 2.26L4.08 13.9V9.4zm6.42 6.11 1.5 1.04-1.5 1.03-1.5-1.03 1.5-1.04zM11 17.54 8.5 15.96l2.5-1.72v3.3zm.5-6.03-1.5-1.04 1.5-1.03 1.5 1.03-1.5 1.04zm4.5.96-1.5-1.04L15.5 9.4v3.07zm0-.96 3.26-2.26 3.26 2.26-3.26 2.26v-2.26zm-6.5-1.94-3.26-2.26 3.26-2.26 3.26 2.26-3.26 2.26zM12 4.7l3.26 2.26L12 9.22 8.74 6.96 12 4.7zM8.5 9.64v.52l-4.75-3.28 4.75 3.28v-.52zm.5-.52 1.5-1.04 1.5 1.03-1.5 1.04-1.5-1.03zm6.5 3.28 4.75-3.28v3.29l-4.75 3.28v-.52zm.5.52 1.5 1.03 1.5 1.04-1.5 1.04-1.5-1.04zm-2.5 1.04 1.5-1.04 1.5 1.04-1.5 1.04-1.5-1.04z"/>',
  stackoverflow:
    '<path d="M15.725 0l-1.72 1.277 6.39 8.588 1.716-1.277L15.725 0zm-3.94 3.418l-1.369 1.644 8.225 6.85 1.369-1.644-8.225-6.85zm-3.15 4.465l-.905 1.94 9.702 4.517.904-1.94-9.701-4.517zm-1.85 4.86l-.44 2.093 10.473 2.201.44-2.092-10.473-2.203zM1.89 15.47V24h18.19v-8.53h-2.133v6.397H4.021v-6.396H1.89zm4.265 2.133v2.13h9.7v-2.13h-9.7z"/>',
  medium:
    '<path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42zM24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75S24 8.83 24 12z"/>',
  website:
    '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};

function socialIcon(platform) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${
    SVG[platform] || SVG.website
  }</svg>`;
}

function socialLinks(socials) {
  if (!socials?.length) return "";
  return `<div class="socials">${socials
    .map(
      (s) =>
        `<a class="social-link" href="${attrHref(s.url)}" target="_blank" rel="noopener" aria-label="Open ${
          s.platform
        }">${socialIcon(s.platform)}</a>`,
    )
    .join("")}</div>`;
}

function avatarHtml(
  profile,
  baseClass = "avatar",
  fallbackClass = "avatar avatar-fallback",
) {
  const initials = (profile.name || "?")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const src = profile.avatarDataUrl || profile.avatarUrl;
  if (src) {
    return `<img class="${baseClass}" src="${attrHref(src)}" alt="${esc(profile.name)}" />`;
  }
  return `<div class="${fallbackClass}" aria-hidden="true">${esc(initials)}</div>`;
}

/** Wide hero/cover banner image (empty string when there's no source). */
function bannerHtml(profile, className) {
  const src = profile.bannerDataUrl || profile.bannerUrl;
  if (!src) return "";
  return `<img class="${className}" src="${attrHref(src)}" alt="" aria-hidden="true" />`;
}

function sectionTitle(id, title) {
  return `<h2 class="section-title" id="${id}">${esc(title)}</h2>`;
}

function renderBody(model) {
  const { profile, sections } = model;
  const on = sections.enabled;
  const navItems = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  const nav = `<nav class="nav" aria-label="Primary">
      <a class="nav-brand" href="#pf-hero">${esc(profile.name || "Portfolio")}</a>
      <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false">☰</button>
      <div class="nav-links">${navItems
        .map(([id, label]) => `<a href="#pf-${id}">${label}</a>`)
        .join("")}</div>
    </nav>`;

  const bannerSrc = profile.bannerDataUrl || profile.bannerUrl;
  const hero = `<header class="hero${bannerSrc ? " hero--banner" : ""}" id="pf-hero">
      ${bannerSrc ? `<div class="hero-cover" aria-hidden="true" style="background-image:url(${attrHref(bannerSrc)})"></div>` : ""}
      <div class="hero-inner">
        ${avatarHtml(profile)}
        <h1 class="hero-name">${esc(profile.name || "Your Name")}</h1>
        <p class="hero-title">${esc(profile.title || "Your role")}</p>
        ${profile.tagline ? `<p class="hero-tagline">${esc(profile.tagline)}</p>` : ""}
        ${socialLinks(model.socials)}
        <div class="hero-actions">
          ${profile.resumeUrl ? `<a class="btn" href="${attrHref(profile.resumeUrl)}" target="_blank" rel="noopener">Resume</a>` : ""}
          ${profile.email ? `<a class="btn btn-ghost" href="mailto:${attrHref(profile.email)}">Email me</a>` : ""}
        </div>
      </div>
    </header>`;

  const about =
    on.about && profile.about
      ? `<section class="section" id="pf-about"><div class="container">
        ${sectionTitle("about", "About")}
        <p class="about-text">${esc(profile.about)}</p>
      </div></section>`
      : "";

  const skills =
    on.skills && model.skills?.length
      ? `<section class="section" id="pf-skills"><div class="container">
        ${sectionTitle("skills", "Skills")}
        <div class="skills">${model.skills
          .map(
            (s) => `<div class="skill">
              <div class="skill-top"><span>${esc(s.name)}</span><span>${Math.round(s.level)}%</span></div>
              <div class="skill-bar"><div class="skill-fill" style="width:${Math.max(0, Math.min(100, s.level))}%"></div></div>
            </div>`,
          )
          .join("")}</div>
      </div></section>`
      : "";

  const projects =
    on.projects && model.projects?.length
      ? `<section class="section" id="pf-projects"><div class="container">
        ${sectionTitle("projects", "Selected Work")}
        <div class="projects">${model.projects
          .map((p) => {
            const tech = p.tech?.length
              ? `<div class="tags">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`
              : "";
            const links = `${p.liveUrl ? `<a class="card-link" href="${attrHref(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ""}${
              p.repoUrl
                ? `<a class="card-link" href="${attrHref(p.repoUrl)}" target="_blank" rel="noopener">Code ↗</a>`
                : ""
            }`;
            return `<article class="project card">
              <div class="card-body">
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.description)}</p>
                ${tech}
                ${links ? `<div class="card-links">${links}</div>` : ""}
              </div>
            </article>`;
          })
          .join("")}</div>
      </div></section>`
      : "";

  const experience =
    on.experience && model.experience?.length
      ? `<section class="section" id="pf-experience"><div class="container">
        ${sectionTitle("experience", "Experience")}
        <div class="timeline">${model.experience
          .map(
            (e) => `<article class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content card">
                <div class="timeline-head"><h3>${esc(e.role)}</h3><span class="period">${esc(e.period)}</span></div>
                <p class="company">${esc(e.company)}</p>
                ${e.bullets?.length ? `<ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
              </div>
            </article>`,
          )
          .join("")}</div>
      </div></section>`
      : "";

  const education =
    on.education && model.education?.length
      ? `<section class="section" id="pf-education"><div class="container">
        ${sectionTitle("education", "Education")}
        <div class="education">${model.education
          .map(
            (ed) => `<div class="edu-item card">
              <div class="edu-head"><h3>${esc(ed.degree)}</h3><span class="period">${esc(ed.year)}</span></div>
              <p class="company">${esc(ed.school)}</p>
            </div>`,
          )
          .join("")}</div>
      </div></section>`
      : "";

  const contact = on.contact
    ? `<section class="section" id="pf-contact"><div class="container">
        ${sectionTitle("contact", "Get in touch")}
        <div class="contact">${profile.email ? `<a class="contact-item" href="mailto:${attrHref(profile.email)}">✉ ${esc(profile.email)}</a>` : ""}${
          profile.phone
            ? `<span class="contact-item">☎ ${esc(profile.phone)}</span>`
            : ""
        }${profile.location ? `<span class="contact-item">⌖ ${esc(profile.location)}</span>` : ""}</div>
        ${socialLinks(model.socials)}
      </div></section>`
    : "";

  const footer = `<footer class="footer">© ${new Date().getFullYear()} ${esc(profile.name || "Portfolio")}. Built with Naytak Generator.</footer>`;

  return `${nav}${hero}${about}${skills}${projects}${experience}${education}${contact}${footer}`;
}

function buildCss(model) {
  const t = getDesignTokens(model.design);
  return `:root {
  --primary: ${t["--pf-primary"]};
  --accent: ${t["--pf-accent"]};
  --bg: ${t["--pf-bg"]};
  --surface: ${t["--pf-surface"]};
  --text: ${t["--pf-text"]};
  --muted: ${t["--pf-muted"]};
  --border: ${t["--pf-border"]};
  --font: ${t["--pf-font"]};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font);
  color: var(--text);
  background: var(--bg);
  line-height: 1.6;
}
a { color: var(--primary); text-decoration: none; }
a:hover { text-decoration: underline; }
.icon { width: 20px; height: 20px; display: block; }

.nav {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 24px;
  background: color-mix(in srgb, var(--surface) 85%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}
.nav-brand { font-weight: 700; color: var(--text); }
.nav-links { display: flex; gap: 22px; }
.nav-links a { color: var(--muted); font-weight: 500; }
.nav-links a:hover { color: var(--primary); text-decoration: none; }
.nav-toggle { display: none; background: none; border: 0; font-size: 22px; cursor: pointer; color: var(--text); }

.hero { position: relative; padding: 80px 24px 64px; text-align: center; }
.hero--banner { padding-top: 0; }
.hero-cover { height: 200px; margin: 0 -24px; background-size: cover; background-position: center; background-repeat: no-repeat; position: relative; }
.hero-cover::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,.05), color-mix(in srgb, var(--bg) 62%, transparent)); }
.hero--banner .hero-inner { margin-top: -56px; z-index: 1; }
.hero-inner { max-width: 760px; margin: 0 auto; position: relative; }
.avatar {
  width: 128px; height: 128px; border-radius: 50%;
  object-fit: cover; margin: 0 auto 20px; display: block;
  border: 4px solid var(--surface); box-shadow: 0 8px 30px rgba(0,0,0,.12);
}
.avatar-fallback {
  display: grid; place-items: center; font-size: 44px; font-weight: 700;
  color: #fff; background: linear-gradient(135deg, var(--primary), var(--accent));
}
.hero-name { font-size: clamp(2rem, 5vw, 3rem); margin: 0 0 6px; }
.hero-title { font-size: 1.25rem; color: var(--primary); font-weight: 600; margin: 0 0 12px; }
.hero-tagline { color: var(--muted); max-width: 560px; margin: 0 auto 22px; }
.socials { display: flex; justify-content: center; gap: 14px; margin: 0 0 24px; }
.social-link {
  width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center;
  background: var(--surface); color: var(--muted);
  border: 1px solid var(--border);
}
.social-link:hover { color: var(--primary); border-color: var(--primary); }
.hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.btn {
  display: inline-block; padding: 11px 22px; border-radius: 10px;
  background: var(--primary); color: #fff; font-weight: 600;
}
.btn-ghost { background: transparent; color: var(--primary); border: 1px solid var(--primary); }

.section { padding: 48px 24px; }
.container { max-width: 900px; margin: 0 auto; }
.section-title { font-size: 1.6rem; margin: 0 0 24px; position: relative; }
.section-title::after {
  content: ""; position: absolute; left: 0; bottom: -8px;
  width: 44px; height: 4px; border-radius: 2px;
  background: linear-gradient(90deg, var(--primary), var(--accent));
}
.about-text { font-size: 1.05rem; color: var(--text); max-width: 720px; }

.skills { display: grid; gap: 16px; }
.skill-top { display: flex; justify-content: space-between; font-size: .95rem; margin-bottom: 6px; }
.skill-bar { height: 10px; border-radius: 6px; background: var(--border); overflow: hidden; }
.skill-fill { height: 100%; border-radius: 6px; background: linear-gradient(90deg, var(--primary), var(--accent)); }

.projects { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; }
.card-body { padding: 20px; }
.card h3 { margin: 0 0 8px; }
.card p { color: var(--muted); margin: 0 0 12px; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; }
.tag {
  font-size: .78rem; padding: 4px 10px; border-radius: 999px;
  background: color-mix(in srgb, var(--primary) 12%, transparent);
  color: var(--primary); font-weight: 600;
}
.card-links { margin-top: 12px; display: flex; gap: 14px; }
.card-link { font-weight: 600; font-size: .9rem; }

.timeline { position: relative; display: grid; gap: 24px; padding-left: 26px; }
.timeline::before {
  content: ""; position: absolute; left: 6px; top: 4px; bottom: 4px;
  width: 2px; background: var(--border);
}
.timeline-item { position: relative; }
.timeline-dot {
  position: absolute; left: -26px; top: 8px;
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--primary) 18%, transparent);
}
.timeline-content { padding: 18px 20px; }
.timeline-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.timeline-head h3 { margin: 0; }
.period { color: var(--muted); font-size: .85rem; white-space: nowrap; }
.company { color: var(--primary); font-weight: 600; margin: 4px 0 8px; }
.timeline-content ul { margin: 0; padding-left: 18px; color: var(--muted); }

.education { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.edu-item { padding: 18px 20px; }
.edu-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.edu-head h3 { margin: 0; font-size: 1.02rem; }

.contact { display: flex; flex-wrap: wrap; gap: 18px; margin-bottom: 20px; }
.contact-item { display: inline-flex; align-items: center; gap: 8px; color: var(--text); font-weight: 500; }

.footer {
  text-align: center; padding: 28px 16px;
  border-top: 1px solid var(--border); color: var(--muted); font-size: .9rem;
}
@media (max-width: 720px) {
  .nav-toggle { display: block; }
  .nav-links {
    display: none; position: absolute; top: 100%; left: 0; right: 0;
    flex-direction: column; align-items: stretch; gap: 0;
    padding: 8px 16px 12px;
    background: var(--surface); border-bottom: 1px solid var(--border);
    box-shadow: 0 12px 24px rgba(0,0,0,.08);
  }
  .nav-links.open { display: flex; }
  .nav-links a { padding: 10px 4px; border-bottom: 1px solid var(--border); }
  .nav-links a:last-child { border-bottom: 0; }
  .hero { padding: 48px 18px 36px; }
  .hero--banner .hero-cover { height: 140px; }
  .hero-name { font-size: 1.8rem; }
  .hero-tagline { font-size: .98rem; }
  .hero-actions .btn { width: 100%; text-align: center; }
  .section { padding: 36px 18px; }
  .section-title { font-size: 1.35rem; }
  .projects { grid-template-columns: 1fr; }
  .contact { flex-direction: column; align-items: flex-start; gap: 12px; }
  .timeline-head { flex-direction: column; align-items: flex-start; gap: 2px; }
  .socials { gap: 10px; }
}
`;
}

function buildScript() {
  return `// Mobile nav toggle
var toggle = document.querySelector('.nav-toggle');
if (toggle) {
  toggle.addEventListener('click', function () {
    var links = toggle.nextElementSibling;
    if (!links) return;
    var open = links.classList.toggle('open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}
`;
}

/** Shared CSS that paints each section with its per-section background. */
const SECTION_THEME_CSS = `\n/* per-section backgrounds */\n#pf-about, #pfs-about, #pfsh-about, #pfmn-about { background: var(--sec-about-bg, transparent); }\n#pf-skills, #pfs-skills, #pfsh-skills, #pfmn-skills { background: var(--sec-skills-bg, transparent); }\n#pf-projects, #pfs-projects, #pfsh-projects, #pfmn-projects { background: var(--sec-projects-bg, transparent); }\n#pf-experience, #pfs-experience, #pfsh-experience, #pfmn-experience { background: var(--sec-experience-bg, transparent); }\n#pf-education, #pfs-education, #pfsh-education, #pfmn-education { background: var(--sec-education-bg, transparent); }\n#pf-contact, #pfs-contact, #pfsh-contact, #pfmn-contact { background: var(--sec-contact-bg, transparent); }\n`;

/** Inline style attr with all per-section background vars (placed on <body>). */
function sectionVarsAttr(model) {
  const ids = [
    "about",
    "skills",
    "projects",
    "experience",
    "education",
    "contact",
  ];
  const parts = [];
  for (const id of ids) {
    const cfg = model.design.sectionThemes?.[id] || {};
    const bg = cfg.bg || "default";
    let value = "transparent";
    if (bg === "surface") value = "var(--surface)";
    else if (bg === "tint")
      value = "color-mix(in srgb, var(--primary) 10%, var(--bg))";
    else if (bg === "custom" && cfg.color) value = cfg.color;
    parts.push(`--sec-${id}-bg: ${value}`);
  }
  return ` style="${parts.join("; ")}"`;
}

export function generatePortfolioSite(model = defaultPortfolio) {
  const font = FONTS.find((f) => f.name === model.design.font);
  const template = model.design.template;
  const css =
    (template === "split"
      ? buildSplitCss(model)
      : template === "showcase"
        ? buildShowcaseCss(model)
        : template === "minimal"
          ? buildMinimalCss(model)
          : buildCss(model)) + SECTION_THEME_CSS;
  const bodyHtml =
    template === "split"
      ? renderSplitBody(model)
      : template === "showcase"
        ? renderShowcaseBody(model)
        : template === "minimal"
          ? renderMinimalBody(model)
          : renderBody(model);
  const head = `<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(model.profile.name || "Portfolio")} — ${esc(model.profile.title || "")}</title>
${buildSeoMeta({
  title: `${model.profile.name || "Portfolio"}${model.profile.title ? ` — ${model.profile.title}` : ""}`,
  description: model.profile.tagline || model.profile.about,
  type: "profile",
})}
${font ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link href="${font.url}" rel="stylesheet" />` : ""}
<style>${css}</style>`;

  const body = `<body${sectionVarsAttr(model)}>
${bodyHtml}
<script>${buildScript()}</script>
</body>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
${body}
</html>
`;

  const readme = `# ${model.profile.name || "Portfolio"}

A personal portfolio generated with [Naytak Generator](https://example.com).

## Run it

Just open \`index.html\` in a browser, or serve the folder:

\`\`\`bash
npx serve .
\`\`\`

The site is fully self-contained — no build step or dependencies required.
`;

  return {
    "index.html": html,
    "README.md": readme,
  };
}

/** Human-readable description of what will be generated. */
export function describeSite(model) {
  const counts = [
    model.projects?.length && `${model.projects.length} project(s)`,
    model.skills?.length && `${model.skills.length} skill(s)`,
    model.experience?.length && `${model.experience.length} role(s)`,
  ].filter(Boolean);
  const meta = [
    model.profile.name || "unnamed profile",
    model.design.template + " template",
    model.design.theme + " theme",
    model.design.font,
  ];
  return `${meta.join(" · ")} — ${counts.length ? counts.join(", ") : "minimal single-page site"}`;
}

/** URL-friendly slug for the generated site / ZIP file name. */
export function portfolioSlug(model) {
  return (
    (model.profile.name || "portfolio")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "portfolio"
  );
}

/** Split template body — profile sidebar + content column. */
function renderSplitBody(model) {
  const { profile, sections } = model;
  const on = sections.enabled;

  const navItems = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  const nav = `<nav class="pfs-nav" aria-label="Primary">${navItems
    .map(([id, label]) => `<a href="#pfs-${id}">${label}</a>`)
    .join("")}</nav>`;

  const meta = `<div class="pfs-meta">${
    profile.email
      ? `<a class="pfs-meta-item" href="mailto:${attrHref(profile.email)}">✉ ${esc(profile.email)}</a>`
      : ""
  }${profile.phone ? `<span class="pfs-meta-item">☎ ${esc(profile.phone)}</span>` : ""}${
    profile.location
      ? `<span class="pfs-meta-item">⌖ ${esc(profile.location)}</span>`
      : ""
  }</div>`;

  const sidebar = `<aside class="pfs-sidebar">
    ${avatarHtml(profile, "pfs-avatar", "pfs-avatar pfs-avatar-fallback")}
    <h1 class="pfs-name">${esc(profile.name || "Your Name")}</h1>
    <p class="pfs-role">${esc(profile.title || "Your role")}</p>
    ${profile.tagline ? `<p class="pfs-tagline">${esc(profile.tagline)}</p>` : ""}
    ${socialLinks(model.socials, "pfs-socials", "pfs-social")}
    ${nav}
    ${meta}
  </aside>`;

  const title = (id, label) =>
    `<h2 class="pfs-section-title" id="pfs-${id}">${label}</h2>`;
  const section = (id, inner) =>
    `<section class="pfs-section" id="pfs-${id}">${inner}</section>`;

  let main = "";
  if (on.about && profile.about) {
    main += section(
      "about",
      `${title("about", "About")}<p class="pfs-about">${esc(profile.about)}</p>`,
    );
  }

  if (on.skills && model.skills?.length) {
    main += section(
      "skills",
      `${title("skills", "Skills")}<div class="pfs-skills">${model.skills
        .map(
          (s) =>
            `<div class="pfs-skill"><div class="pfs-skill-top"><span>${esc(s.name)}</span><span>${Math.round(
              s.level,
            )}%</span></div><div class="pfs-skill-bar"><div class="pfs-skill-fill" style="width:${Math.max(
              0,
              Math.min(100, s.level),
            )}%"></div></div></div>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.projects && model.projects?.length) {
    main += section(
      "projects",
      `${title("projects", "Selected Work")}<div class="pfs-projects">${model.projects
        .map((p) => {
          const tech = p.tech?.length
            ? `<div class="pfs-tags">${p.tech.map((t) => `<span class="pfs-tag">${esc(t)}</span>`).join("")}</div>`
            : "";
          const links = `${p.liveUrl ? `<a class="pfs-link" href="${attrHref(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ""}${
            p.repoUrl
              ? `<a class="pfs-link" href="${attrHref(p.repoUrl)}" target="_blank" rel="noopener">Code ↗</a>`
              : ""
          }`;
          return `<article class="pfs-card"><h3>${esc(p.title)}</h3><p>${esc(
            p.description,
          )}</p>${tech}${links ? `<div class="pfs-card-links">${links}</div>` : ""}</article>`;
        })
        .join("")}</div>`,
    );
  }

  if (on.experience && model.experience?.length) {
    main += section(
      "experience",
      `${title("experience", "Experience")}<div class="pfs-timeline">${model.experience
        .map(
          (e) =>
            `<div class="pfs-tl-item"><div class="pfs-tl-dot"></div><div class="pfs-tl-card"><div class="pfs-tl-head"><h3>${esc(
              e.role,
            )}</h3>${e.period ? `<span class="pfs-period">${esc(e.period)}</span>` : ""}</div>${
              e.company ? `<p class="pfs-company">${esc(e.company)}</p>` : ""
            }${
              e.bullets?.length
                ? `<ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
                : ""
            }</div></div>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.education && model.education?.length) {
    main += section(
      "education",
      `${title("education", "Education")}<div class="pfs-education">${model.education
        .map(
          (ed) =>
            `<div class="pfs-edu"><h3>${esc(ed.degree)}</h3>${
              ed.school ? `<p class="pfs-company">${esc(ed.school)}</p>` : ""
            }${ed.year ? `<span class="pfs-period">${esc(ed.year)}</span>` : ""}</div>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.contact) {
    main += section(
      "contact",
      `${title("contact", "Get in touch")}<div class="pfs-contact">${
        profile.email
          ? `<a class="pfs-link" href="mailto:${attrHref(profile.email)}">✉ ${esc(profile.email)}</a>`
          : ""
      }${profile.phone ? `<span class="pfs-contact-item">☎ ${esc(profile.phone)}</span>` : ""}${
        profile.location
          ? `<span class="pfs-contact-item">⌖ ${esc(profile.location)}</span>`
          : ""
      }</div>`,
    );
  }

  const footer = `<footer class="pfs-footer">© ${new Date().getFullYear()} ${esc(
    profile.name || "Portfolio",
  )}. Built with Naytak Generator.</footer>`;

  return `${bannerHtml(
    profile,
    "pfs-banner",
  )}<div class="pfs-layout">${sidebar}<main class="pfs-main">${main}</main></div>${footer}`;
}

/** Split template CSS (sidebar + content column). */
function buildSplitCss(model) {
  const t = getDesignTokens(model.design);
  return `:root {
  --primary: ${t["--pf-primary"]};
  --accent: ${t["--pf-accent"]};
  --bg: ${t["--pf-bg"]};
  --surface: ${t["--pf-surface"]};
  --text: ${t["--pf-text"]};
  --muted: ${t["--pf-muted"]};
  --border: ${t["--pf-border"]};
  --font: ${t["--pf-font"]};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: var(--font); color: var(--text); background: var(--bg); line-height: 1.6; }
a { color: var(--primary); text-decoration: none; }
a:hover { text-decoration: underline; }
.icon { width: 20px; height: 20px; display: block; }

.pfs-layout { display: grid; grid-template-columns: 300px 1fr; min-height: 100vh; }
.pfs-sidebar {
  position: sticky; top: 0; align-self: start; height: 100vh; overflow-y: auto;
  display: flex; flex-direction: column; gap: 14px; padding: 40px 28px;
  background: var(--surface); border-right: 1px solid var(--border); text-align: center;
}
.pfs-avatar { width: 108px; height: 108px; border-radius: 50%; object-fit: cover; margin: 0 auto; border: 4px solid var(--bg); box-shadow: 0 8px 24px rgba(0,0,0,.12); }
.pfs-avatar-fallback { display: grid; place-items: center; font-size: 40px; font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--primary), var(--accent)); }
.pfs-name { font-size: 1.5rem; margin: 0; line-height: 1.25; }
.pfs-role { color: var(--primary); font-weight: 600; margin: 0; font-size: .98rem; }
.pfs-tagline { color: var(--muted); font-size: .92rem; margin: 0; }
.pfs-socials { display: flex; justify-content: center; gap: 10px; }
.pfs-social { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; background: var(--bg); color: var(--muted); border: 1px solid var(--border); }
.pfs-social:hover { color: var(--primary); border-color: var(--primary); text-decoration: none; }
.pfs-nav { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; }
.pfs-nav a { padding: 8px 10px; border-radius: 8px; color: var(--muted); font-weight: 500; font-size: .92rem; }
.pfs-nav a:hover { color: var(--primary); background: color-mix(in srgb, var(--primary) 8%, transparent); text-decoration: none; }
.pfs-meta { display: flex; flex-direction: column; gap: 8px; margin-top: auto; padding-top: 16px; border-top: 1px solid var(--border); }
.pfs-meta-item { display: inline-flex; align-items: center; justify-content: center; gap: 8px; color: var(--muted); font-size: .86rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.pfs-main { padding: 48px 40px 24px; max-width: 880px; }
.pfs-banner { width: 100%; height: 200px; object-fit: cover; display: block; }
.pfs-section { margin-bottom: 44px; }
.pfs-section-title { font-size: 1.45rem; margin: 0 0 22px; position: relative; }
.pfs-section-title::after { content: ""; position: absolute; left: 0; bottom: -8px; width: 42px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--primary), var(--accent)); }
.pfs-about { font-size: 1.02rem; max-width: 680px; }
.pfs-skills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px 28px; }
.pfs-skill-top { display: flex; justify-content: space-between; font-size: .92rem; margin-bottom: 6px; }
.pfs-skill-bar { height: 9px; border-radius: 6px; background: var(--border); overflow: hidden; }
.pfs-skill-fill { height: 100%; border-radius: 6px; background: linear-gradient(90deg, var(--primary), var(--accent)); }
.pfs-projects { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }
.pfs-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; }
.pfs-card h3 { margin: 0 0 8px; font-size: 1.05rem; }
.pfs-card p { color: var(--muted); margin: 0 0 12px; font-size: .95rem; }
.pfs-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.pfs-tag { font-size: .76rem; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--primary) 12%, transparent); color: var(--primary); font-weight: 600; }
.pfs-card-links { margin-top: 12px; display: flex; gap: 14px; }
.pfs-link { font-weight: 600; font-size: .88rem; }
.pfs-timeline { position: relative; display: grid; gap: 20px; padding-left: 22px; }
.pfs-timeline::before { content: ""; position: absolute; left: 5px; top: 4px; bottom: 4px; width: 2px; background: var(--border); }
.pfs-tl-item { position: relative; }
.pfs-tl-dot { position: absolute; left: -22px; top: 8px; width: 11px; height: 11px; border-radius: 50%; background: var(--primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--primary) 18%, transparent); }
.pfs-tl-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px; }
.pfs-tl-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.pfs-tl-head h3 { margin: 0; }
.pfs-period { color: var(--muted); font-size: .84rem; white-space: nowrap; }
.pfs-company { color: var(--primary); font-weight: 600; margin: 4px 0 8px; font-size: .92rem; }
.pfs-tl-card ul { margin: 0; padding-left: 18px; color: var(--muted); font-size: .92rem; }
.pfs-education { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; }
.pfs-edu { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px; }
.pfs-edu h3 { margin: 0 0 4px; font-size: 1rem; }
.pfs-contact { display: flex; flex-wrap: wrap; gap: 16px; }
.pfs-contact-item { display: inline-flex; align-items: center; color: var(--text); font-weight: 500; }
.pfs-footer { text-align: center; padding: 24px 16px; border-top: 1px solid var(--border); color: var(--muted); font-size: .88rem; }
@media (max-width: 820px) {
  .pfs-layout { grid-template-columns: 1fr; }
  .pfs-sidebar { position: static; height: auto; padding: 28px 20px 20px; border-right: 0; border-bottom: 1px solid var(--border); }
  .pfs-nav { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 6px; }
  .pfs-meta { margin-top: 4px; }
  .pfs-main { padding: 32px 20px 16px; }
  .pfs-banner { height: 140px; }
  .pfs-skills { grid-template-columns: 1fr; }
}
`;
}

/** Showcase template body — bold editorial hero + image-led project cards. */
function renderShowcaseBody(model) {
  const { profile, sections } = model;
  const on = sections.enabled;

  const navItems = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  const nav = `<nav class="pfsh-nav" aria-label="Primary">
    <a class="pfsh-brand" href="#pfsh-hero">${esc(profile.name || "Portfolio")}</a>
    <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false">☰</button>
    <div class="pfsh-links">${navItems
      .map(([id, label]) => `<a href="#pfsh-${id}">${label}</a>`)
      .join("")}</div>
  </nav>`;

  const hero = `<header class="pfsh-hero" id="pfsh-hero">
    ${bannerHtml(profile, "pfsh-banner")}
    <div class="pfsh-hero-inner">
      <p class="pfsh-eyebrow">Hello, I'm</p>
      <h1 class="pfsh-name">${esc(profile.name || "Your Name")}</h1>
      <p class="pfsh-role">${esc(profile.title || "Your role")}</p>
      ${profile.tagline ? `<p class="pfsh-tagline">${esc(profile.tagline)}</p>` : ""}
      ${socialLinks(model.socials, "pfsh-socials", "pfsh-social")}
      <div class="pfsh-actions">
        ${profile.resumeUrl ? `<a class="pfsh-btn" href="${attrHref(profile.resumeUrl)}" target="_blank" rel="noopener">Resume</a>` : ""}
        ${profile.email ? `<a class="pfsh-btn pfsh-btn-ghost" href="mailto:${attrHref(profile.email)}">Email me</a>` : ""}
      </div>
    </div>
  </header>`;

  const title = (id, label) =>
    `<h2 class="pfsh-section-title" id="pfsh-${id}">${label}</h2>`;
  const section = (id, inner) =>
    `<section class="pfsh-section" id="pfsh-${id}">${inner}</section>`;

  let main = "";
  if (on.about && profile.about) {
    main += section(
      "about",
      `${title("about", "About")}<p class="pfsh-about">${esc(profile.about)}</p>`,
    );
  }

  if (on.skills && model.skills?.length) {
    main += section(
      "skills",
      `${title("skills", "Skills")}<div class="pfsh-pills">${model.skills
        .map(
          (s) =>
            `<span class="pfsh-pill">${esc(s.name)}<em>${Math.round(s.level)}%</em></span>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.projects && model.projects?.length) {
    main += section(
      "projects",
      `${title("projects", "Selected Work")}<div class="pfsh-projects">${model.projects
        .map((p) => {
          const imgSrc = p.imageDataUrl || p.imageUrl;
          const img = imgSrc
            ? `<img class="pfsh-card-img" src="${attrHref(imgSrc)}" alt="${esc(p.title)}" />`
            : `<div class="pfsh-card-img pfsh-card-img--fallback" aria-hidden="true"></div>`;
          const tech = p.tech?.length
            ? `<div class="pfsh-tags">${p.tech.map((t) => `<span class="pfsh-tag">${esc(t)}</span>`).join("")}</div>`
            : "";
          const links = `${p.liveUrl ? `<a class="pfsh-link" href="${attrHref(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ""}${
            p.repoUrl
              ? `<a class="pfsh-link" href="${attrHref(p.repoUrl)}" target="_blank" rel="noopener">Code ↗</a>`
              : ""
          }`;
          return `<article class="pfsh-card">${img}<div class="pfsh-card-body"><h3>${esc(p.title)}</h3><p>${esc(
            p.description,
          )}</p>${tech}${links ? `<div class="pfsh-card-links">${links}</div>` : ""}</div></article>`;
        })
        .join("")}</div>`,
    );
  }

  if (on.experience && model.experience?.length) {
    main += section(
      "experience",
      `${title("experience", "Experience")}<div class="pfsh-roles">${model.experience
        .map(
          (e) =>
            `<div class="pfsh-role"><div class="pfsh-role-head"><h3>${esc(e.role)}</h3>${
              e.period
                ? `<span class="pfsh-period">${esc(e.period)}</span>`
                : ""
            }</div>${e.company ? `<p class="pfsh-company">${esc(e.company)}</p>` : ""}${
              e.bullets?.length
                ? `<ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
                : ""
            }</div>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.education && model.education?.length) {
    main += section(
      "education",
      `${title("education", "Education")}<div class="pfsh-roles">${model.education
        .map(
          (ed) =>
            `<div class="pfsh-role"><h3>${esc(ed.degree)}</h3>${
              ed.school
                ? `<p class="pfsh-company">${esc(ed.school)}${ed.year ? ` · ${esc(ed.year)}` : ""}</p>`
                : ""
            }</div>`,
        )
        .join("")}</div>`,
    );
  }

  if (on.contact) {
    main += section(
      "contact",
      `${title("contact", "Get in touch")}<div class="pfsh-contact-items">${
        profile.email
          ? `<a class="pfsh-link pfsh-email" href="mailto:${attrHref(profile.email)}">${esc(profile.email)}</a>`
          : ""
      }${profile.phone ? `<span>${esc(profile.phone)}</span>` : ""}${
        profile.location ? `<span>${esc(profile.location)}</span>` : ""
      }</div>${socialLinks(model.socials, "pfsh-socials", "pfsh-social")}`,
    );
  }

  const footer = `<footer class="pfsh-footer">© ${new Date().getFullYear()} ${esc(
    profile.name || "Portfolio",
  )}. Built with Naytak Generator.</footer>`;

  return `${nav}${hero}<main class="pfsh-main">${main}</main>${footer}`;
}

/** Showcase template CSS. */
function buildShowcaseCss(model) {
  const t = getDesignTokens(model.design);
  return `:root {
  --primary: ${t["--pf-primary"]};
  --accent: ${t["--pf-accent"]};
  --bg: ${t["--pf-bg"]};
  --surface: ${t["--pf-surface"]};
  --text: ${t["--pf-text"]};
  --muted: ${t["--pf-muted"]};
  --border: ${t["--pf-border"]};
  --font: ${t["--pf-font"]};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: var(--font); color: var(--text); background: var(--bg); line-height: 1.6; }
a { color: var(--primary); text-decoration: none; }
a:hover { text-decoration: underline; }
.icon { width: 20px; height: 20px; display: block; }

.pfsh-nav { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; padding: 14px 26px; background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); }
.pfsh-brand { font-weight: 800; color: var(--text); font-size: 1.05rem; }
.pfsh-links { display: flex; gap: 22px; }
.pfsh-links a { color: var(--muted); font-weight: 500; font-size: .92rem; }
.pfsh-links a:hover { color: var(--primary); text-decoration: none; }
.nav-toggle { display: none; background: none; border: 0; font-size: 22px; cursor: pointer; color: var(--text); }

.pfsh-hero { position: relative; padding: 96px 24px 72px; text-align: center; overflow: hidden; }
.pfsh-banner { width: 100%; max-width: 980px; height: 300px; object-fit: cover; display: block; border-radius: 18px; margin: 0 auto 28px; box-shadow: 0 12px 40px rgba(0,0,0,.18); position: relative; z-index: 1; }
.pfsh-hero::before, .pfsh-hero::after { content: ""; position: absolute; border-radius: 50%; filter: blur(70px); opacity: .35; pointer-events: none; }
.pfsh-hero::before { width: 360px; height: 360px; left: -80px; top: -80px; background: var(--primary); }
.pfsh-hero::after { width: 300px; height: 300px; right: -60px; bottom: -60px; background: var(--accent); }
.pfsh-hero-inner { position: relative; max-width: 800px; margin: 0 auto; }
.pfsh-eyebrow { text-transform: uppercase; letter-spacing: .22em; font-size: .8rem; font-weight: 700; color: var(--muted); margin: 0 0 10px; }
.pfsh-name { font-size: clamp(2.6rem, 8vw, 4.5rem); font-weight: 800; line-height: 1.05; margin: 0 0 14px; background: linear-gradient(100deg, var(--primary), var(--accent)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.pfsh-role { font-size: 1.3rem; font-weight: 600; color: var(--text); margin: 0 0 12px; }
.pfsh-tagline { color: var(--muted); max-width: 560px; margin: 0 auto 26px; font-size: 1.05rem; }
.pfsh-socials { display: flex; justify-content: center; gap: 12px; margin: 0 0 26px; }
.pfsh-social { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--muted); border: 1px solid var(--border); }
.pfsh-social:hover { color: var(--primary); border-color: var(--primary); text-decoration: none; }
.pfsh-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.pfsh-btn { display: inline-block; padding: 12px 26px; border-radius: 999px; background: linear-gradient(100deg, var(--primary), var(--accent)); color: #fff; font-weight: 700; }
.pfsh-btn:hover { text-decoration: none; filter: brightness(1.05); }
.pfsh-btn-ghost { background: transparent; color: var(--primary); border: 1.5px solid var(--primary); }

.pfsh-main { max-width: 980px; margin: 0 auto; padding: 0 24px 24px; }
.pfsh-section { padding: 52px 0; border-top: 1px solid var(--border); }
.pfsh-section:first-child { border-top: 0; }
.pfsh-section-title { font-size: 1.4rem; font-weight: 800; margin: 0 0 22px; text-transform: uppercase; letter-spacing: .08em; }
.pfsh-about { font-size: 1.08rem; max-width: 720px; }
.pfsh-pills { display: flex; flex-wrap: wrap; gap: 10px; }
.pfsh-pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); font-weight: 600; font-size: .92rem; }
.pfsh-pill em { font-style: normal; font-size: .78rem; color: var(--primary); font-weight: 800; }
.pfsh-projects { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.pfsh-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
.pfsh-card-img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; border-bottom: 1px solid var(--border); }
.pfsh-card-img--fallback { background: linear-gradient(135deg, color-mix(in srgb, var(--primary) 25%, var(--surface)), var(--surface)); }
.pfsh-card-body { padding: 18px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.pfsh-card-body h3 { margin: 0; font-size: 1.1rem; }
.pfsh-card-body p { color: var(--muted); margin: 0; font-size: .95rem; }
.pfsh-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.pfsh-tag { font-size: .76rem; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--primary) 12%, transparent); color: var(--primary); font-weight: 600; }
.pfsh-card-links { margin-top: auto; padding-top: 10px; display: flex; gap: 14px; }
.pfsh-link { font-weight: 700; font-size: .9rem; }
.pfsh-roles { display: grid; gap: 18px; }
.pfsh-role { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px 20px; }
.pfsh-role-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.pfsh-role-head h3, .pfsh-role > h3 { margin: 0; font-size: 1.08rem; }
.pfsh-period { color: var(--muted); font-size: .84rem; white-space: nowrap; }
.pfsh-company { color: var(--primary); font-weight: 600; margin: 4px 0 8px; font-size: .92rem; }
.pfsh-role ul { margin: 0; padding-left: 18px; color: var(--muted); font-size: .92rem; }
.pfsh-contact { text-align: center; }
.pfsh-contact-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; color: var(--muted); margin-bottom: 22px; }
.pfsh-email { font-size: 1.1rem; }
.pfsh-footer { text-align: center; padding: 26px 16px; border-top: 1px solid var(--border); color: var(--muted); font-size: .88rem; }
@media (max-width: 720px) {
  .nav-toggle { display: block; }
  .pfsh-links { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; align-items: stretch; gap: 0; padding: 8px 16px 12px; background: var(--surface); border-bottom: 1px solid var(--border); box-shadow: 0 12px 24px rgba(0,0,0,.08); }
  .pfsh-links.open { display: flex; }
  .pfsh-links a { padding: 10px 4px; border-bottom: 1px solid var(--border); }
  .pfsh-links a:last-child { border-bottom: 0; }
  .pfsh-hero { padding: 64px 18px 48px; }
  .pfsh-banner { height: 190px; border-radius: 14px; margin-bottom: 22px; }
  .pfsh-main { padding: 0 18px 16px; }
  .pfsh-section { padding: 40px 0; }
  .pfsh-projects { grid-template-columns: 1fr; }
  .pfsh-actions .pfsh-btn { width: 100%; text-align: center; }
}
`;
}

/** Minimal template body — typography-first, no cards. */
function renderMinimalBody(model) {
  const { profile, sections } = model;
  const on = sections.enabled;

  const navItems = [
    on.about && ["about", "About"],
    on.skills && ["skills", "Skills"],
    on.projects && ["projects", "Work"],
    on.experience && ["experience", "Experience"],
    on.contact && ["contact", "Contact"],
  ].filter(Boolean);

  const nav = `<nav class="pfmn-nav" aria-label="Primary">
    <a class="pfmn-brand" href="#pfmn-hero">${esc(profile.name || "Portfolio")}</a>
    <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false">☰</button>
    <div class="pfmn-links">${navItems
      .map(([id, label]) => `<a href="#pfmn-${id}">${label}</a>`)
      .join("")}</div>
  </nav>`;

  const hero = `<header class="pfmn-hero" id="pfmn-hero">
    ${bannerHtml(profile, "pfmn-banner")}
    <h1 class="pfmn-name">${esc(profile.name || "Your Name")}</h1>
    <p class="pfmn-role">${esc(profile.title || "Your role")}</p>
    ${profile.tagline ? `<p class="pfmn-tagline">${esc(profile.tagline)}</p>` : ""}
    ${socialLinks(model.socials, "pfmn-socials", "pfmn-social")}
  </header>`;

  const SECTION_TITLES = {
    about: "About",
    skills: "Skills",
    projects: "Work",
    experience: "Experience",
    education: "Education",
    contact: "Contact",
  };
  const section = (id, inner) =>
    `<section class="pfmn-section" id="pfmn-${id}"><h2 class="pfmn-section-title">${SECTION_TITLES[id]}</h2>${inner}</section>`;

  let main = "";
  if (on.about && profile.about) {
    main += section("about", `<p class="pfmn-text">${esc(profile.about)}</p>`);
  }
  if (on.skills && model.skills?.length) {
    main += section(
      "skills",
      `<div class="pfmn-skills">${model.skills.map((s) => `<span class="pfmn-skill">${esc(s.name)}</span>`).join("")}</div>`,
    );
  }
  if (on.projects && model.projects?.length) {
    main += section(
      "projects",
      `<div class="pfmn-projects">${model.projects
        .map(
          (p) =>
            `<article class="pfmn-project"><div class="pfmn-project-head"><h3>${esc(p.title)}</h3>${
              p.tech?.length
                ? `<span class="pfmn-meta">${p.tech.map((t) => esc(t)).join(" · ")}</span>`
                : ""
            }</div><p class="pfmn-text">${esc(p.description)}</p>${
              p.liveUrl || p.repoUrl
                ? `<div class="pfmn-links">${p.liveUrl ? `<a class="pfmn-link" href="${attrHref(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ""}${
                    p.repoUrl
                      ? `<a class="pfmn-link" href="${attrHref(p.repoUrl)}" target="_blank" rel="noopener">Code ↗</a>`
                      : ""
                  }</div>`
                : ""
            }</article>`,
        )
        .join("")}</div>`,
    );
  }
  if (on.experience && model.experience?.length) {
    main += section(
      "experience",
      `<div class="pfmn-list">${model.experience
        .map(
          (e) =>
            `<div class="pfmn-row"><div class="pfmn-row-main"><h3 class="pfmn-row-title">${esc(e.role)}</h3>${
              e.company ? `<p class="pfmn-meta">${esc(e.company)}</p>` : ""
            }</div>${e.period ? `<span class="pfmn-meta pfmn-period">${esc(e.period)}</span>` : ""}</div>`,
        )
        .join("")}</div>`,
    );
  }
  if (on.education && model.education?.length) {
    main += section(
      "education",
      `<div class="pfmn-list">${model.education
        .map(
          (ed) =>
            `<div class="pfmn-row"><div class="pfmn-row-main"><h3 class="pfmn-row-title">${esc(ed.degree)}</h3>${
              ed.school ? `<p class="pfmn-meta">${esc(ed.school)}</p>` : ""
            }</div>${ed.year ? `<span class="pfmn-meta pfmn-period">${esc(ed.year)}</span>` : ""}</div>`,
        )
        .join("")}</div>`,
    );
  }
  if (on.contact) {
    main += section(
      "contact",
      profile.email
        ? `<a class="pfmn-email" href="mailto:${attrHref(profile.email)}">${esc(profile.email)}</a>`
        : "",
    );
  }

  const footer = `<footer class="pfmn-footer">© ${new Date().getFullYear()} ${esc(profile.name || "Portfolio")}.</footer>`;

  return `${nav}${hero}<main class="pfmn-main">${main}</main>${footer}`;
}

/** Minimal template CSS. */
function buildMinimalCss(model) {
  const t = getDesignTokens(model.design);
  return `:root {
  --primary: ${t["--pf-primary"]};
  --accent: ${t["--pf-accent"]};
  --bg: ${t["--pf-bg"]};
  --surface: ${t["--pf-surface"]};
  --text: ${t["--pf-text"]};
  --muted: ${t["--pf-muted"]};
  --border: ${t["--pf-border"]};
  --font: ${t["--pf-font"]};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: var(--font); color: var(--text); background: var(--bg); line-height: 1.7; }
a { color: var(--primary); text-decoration: none; }
a:hover { text-decoration: underline; }
.icon { width: 20px; height: 20px; display: block; }

.pfmn-nav { display: flex; align-items: center; justify-content: space-between; max-width: 720px; margin: 0 auto; padding: 22px 24px 0; }
.pfmn-brand { font-weight: 700; color: var(--text); }
.pfmn-links { display: flex; gap: 18px; }
.pfmn-links a { color: var(--muted); font-size: .92rem; font-weight: 500; }
.pfmn-links a:hover { color: var(--primary); text-decoration: none; }
.nav-toggle { display: none; background: none; border: 0; font-size: 22px; cursor: pointer; color: var(--text); }

.pfmn-hero { max-width: 720px; margin: 0 auto; padding: 88px 24px 56px; }
.pfmn-banner { width: 100%; max-width: 720px; height: 220px; object-fit: cover; display: block; border-radius: 12px; margin: 0 auto 26px; }
.pfmn-name { font-size: clamp(2.4rem, 7vw, 3.6rem); font-weight: 700; letter-spacing: -.02em; margin: 0 0 8px; }
.pfmn-role { font-size: 1.15rem; color: var(--primary); font-weight: 600; margin: 0 0 10px; }
.pfmn-tagline { color: var(--muted); margin: 0 0 28px; font-size: 1.05rem; }
.pfmn-socials { display: flex; gap: 14px; }
.pfmn-social { color: var(--muted); display: grid; place-items: center; }
.pfmn-social:hover { color: var(--primary); text-decoration: none; }

.pfmn-main { max-width: 720px; margin: 0 auto; padding: 0 24px 40px; }
.pfmn-section { padding: 40px 0; border-top: 1px solid var(--border); }
.pfmn-section-title { font-size: .8rem; text-transform: uppercase; letter-spacing: .18em; color: var(--muted); font-weight: 700; margin: 0 0 18px; }
.pfmn-text { color: var(--text); margin: 0; font-size: 1rem; }
.pfmn-skills { display: flex; flex-wrap: wrap; gap: 6px 18px; }
.pfmn-skill { color: var(--text); font-size: .98rem; }
.pfmn-skill::after { content: ","; color: var(--muted); }
.pfmn-skill:last-child::after { content: ""; }
.pfmn-projects { display: grid; gap: 28px; }
.pfmn-project { display: flex; flex-direction: column; gap: 8px; }
.pfmn-project-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.pfmn-project h3 { margin: 0; font-size: 1.25rem; letter-spacing: -.01em; }
.pfmn-meta { color: var(--muted); font-size: .88rem; margin: 0; }
.pfmn-links { display: flex; gap: 16px; }
.pfmn-link { font-size: .9rem; font-weight: 600; }
.pfmn-list { display: grid; gap: 14px; }
.pfmn-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.pfmn-row-title { margin: 0; font-size: 1.05rem; font-weight: 600; }
.pfmn-period { white-space: nowrap; }
.pfmn-email { font-size: 1.3rem; font-weight: 600; }
.pfmn-footer { max-width: 720px; margin: 0 auto; padding: 20px 24px 36px; border-top: 1px solid var(--border); color: var(--muted); font-size: .85rem; }
@media (max-width: 560px) {
  .pfmn-nav { flex-wrap: wrap; gap: 8px; padding-top: 14px; }
  .nav-toggle { display: block; margin-left: auto; }
  .pfmn-links { display: none; flex-basis: 100%; flex-direction: column; gap: 4px; }
  .pfmn-links.open { display: flex; }
  .pfmn-hero { padding: 60px 20px 40px; }
  .pfmn-banner { height: 150px; border-radius: 10px; margin-bottom: 18px; }
  .pfmn-main { padding: 0 20px 24px; }
}
`;
}
