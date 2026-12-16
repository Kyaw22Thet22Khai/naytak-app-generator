import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  SegmentedControl,
  useTheme,
  IconRefresh,
  IconSparkles,
  IconHome,
  IconSun,
  IconMoon,
} from "naytak-react-ui";
import {
  defaultPortfolio,
  samplePortfolio,
  STORAGE_KEY,
} from "./model/portfolio.js";
import { defaultBlog, sampleBlog, BLOG_STORAGE_KEY } from "./model/blog.js";
import {
  defaultWebsite,
  sampleWebsite,
  WEBSITE_STORAGE_KEY,
} from "./model/website.js";
import {
  defaultLanding,
  sampleLanding,
  LANDING_STORAGE_KEY,
} from "./model/landing.js";
import { defaultDocs, sampleDocs, DOCS_STORAGE_KEY } from "./model/docs.js";
import { defaultImage, sampleImage, IMAGE_STORAGE_KEY } from "./model/image.js";
import {
  defaultSocial,
  sampleSocial,
  SOCIAL_STORAGE_KEY,
} from "./model/social.js";
import { usePersistedModel } from "./persist/usePersistedModel.js";
// Each generator is a separate lazy chunk, loaded only when opened — the
// launcher/home shell stays small and loads fast.
const PortfolioWizard = lazy(() => import("./wizard/portfolioWizard.jsx"));
const PortfolioPreview = lazy(() => import("./preview/portfolioPreview.jsx"));
const BlogWizard = lazy(() => import("./wizard/blogWizard.jsx"));
const BlogPreview = lazy(() => import("./preview/blogPreview.jsx"));
const LandingWizard = lazy(() => import("./wizard/landingWizard.jsx"));
const LandingSite = lazy(() => import("./preview/landingPreview.jsx"));
const DocsWizard = lazy(() => import("./wizard/docsWizard.jsx"));
const DocsSite = lazy(() => import("./preview/docsPreview.jsx"));
const WebsiteEditor = lazy(() => import("./editor/websiteEditor.jsx"));
const ImageEditor = lazy(() => import("./editor/imageEditor.jsx"));
const SocialStudio = lazy(() => import("./editor/socialStudio.jsx"));
import "./preview/sectionThemes.css";
import "./app.css";

const DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "tablet", label: "Tablet" },
  { value: "mobile", label: "Mobile" },
];

/** True when a model still deep-equals its default (user hasn't started yet). */
const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const GENERATORS = {
  portfolio: {
    title: "Portfolio",
    subtitle: "Resumes & personal sites",
    icon: "🖼️",
  },
  blog: {
    title: "Blog",
    subtitle: "Blogs & journals",
    icon: "✍️",
  },
  website: {
    title: "Website",
    subtitle: "Freeform drag & drop sites",
    icon: "🌐",
  },
  landing: {
    title: "Landing",
    subtitle: "Product & marketing pages",
    icon: "🚀",
  },
  docs: {
    title: "Docs",
    subtitle: "Knowledge bases & manuals",
    icon: "📚",
  },
  image: {
    title: "Image",
    subtitle: "Posters, social & quote cards",
    icon: "🎨",
  },
  social: {
    title: "Social",
    subtitle: "One post, every platform",
    icon: "📣",
  },
};

/** Header button that toggles the app light/dark theme. */
function ThemeToggle() {
  const { mode, toggleMode } = useTheme();
  const dark = mode === "dark";
  return (
    <Button
      variant="ghost"
      size="sm"
      className="theme-toggle"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleMode}>
      {dark ? <IconSun size={16} /> : <IconMoon size={16} />}
    </Button>
  );
}

function Launcher({ onSelect }) {
  return (
    <div className="launcher">
      <h2 className="launcher-heading">What do you want to generate?</h2>
      <p className="launcher-hint">
        Pick a generator to get started. Your work is saved automatically.
      </p>
      <div className="launcher-grid">
        {Object.entries(GENERATORS).map(([key, g]) => (
          <button
            key={key}
            type="button"
            className="launcher-card"
            onClick={() => onSelect(key)}>
            <span className="launcher-icon" aria-hidden="true">
              {g.icon}
            </span>
            <span className="launcher-title">{g.title}</span>
            <span className="launcher-sub">{g.subtitle}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const { mode } = useTheme();
  // Keep the chosen theme in localStorage so it survives reloads.
  useEffect(() => {
    try {
      localStorage.setItem("naytak.theme", mode);
    } catch {
      /* storage unavailable — ignore */
    }
  }, [mode]);

  const [screen, setScreen] = useState("home"); // 'home' | 'portfolio' | 'blog' | 'website'
  const [device, setDevice] = useState("desktop");
  const [blogPost, setBlogPost] = useState(null); // index of previewed post, or null
  const [portfolioModel, setPortfolioModel] = usePersistedModel(
    defaultPortfolio,
    STORAGE_KEY,
  );
  const [blogModel, setBlogModel] = usePersistedModel(
    defaultBlog,
    BLOG_STORAGE_KEY,
  );
  const [websiteModel, setWebsiteModel] = usePersistedModel(
    defaultWebsite,
    WEBSITE_STORAGE_KEY,
  );
  const [landingModel, setLandingModel] = usePersistedModel(
    defaultLanding,
    LANDING_STORAGE_KEY,
  );
  const [docsModel, setDocsModel] = usePersistedModel(
    defaultDocs,
    DOCS_STORAGE_KEY,
  );
  const [imageModel, setImageModel] = usePersistedModel(
    defaultImage,
    IMAGE_STORAGE_KEY,
  );
  const [socialModel, setSocialModel] = usePersistedModel(
    defaultSocial,
    SOCIAL_STORAGE_KEY,
  );

  // Smart preview: scroll the live preview to the section matching the active
  // wizard step and briefly flash it, keeping edits and output connected.
  const stageRef = useRef(null);
  const [previewFocus, setPreviewFocus] = useState(null);
  useEffect(() => {
    if (!previewFocus?.anchor) return;
    const stage = stageRef.current;
    if (!stage) return;
    // "top" is a sentinel meaning scroll the preview back to the start.
    if (previewFocus.anchor === "top") {
      stage.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Otherwise anchor is a full CSS selector (e.g. "#ln-features", ".dc-main",
    // "article") so each generator can point at whatever its preview renders.
    let el = null;
    try {
      el = stage.querySelector(previewFocus.anchor);
    } catch {
      el = null;
    }
    if (!el) return;
    const sr = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    stage.scrollTo({
      top: stage.scrollTop + (r.top - sr.top) - 12,
      behavior: "smooth",
    });
    el.classList.add("preview-flash");
    const t = setTimeout(() => el.classList.remove("preview-flash"), 1200);
    return () => clearTimeout(t);
  }, [previewFocus]);
  const focusSection = useCallback(
    (anchor) => setPreviewFocus({ anchor, n: Date.now() }),
    [],
  );
  // On narrow screens the wizard and preview become Edit | Preview tabs.
  const [mobileView, setMobileView] = useState("edit");

  const isBlog = screen === "blog";
  const isWebsite = screen === "website";
  const isLanding = screen === "landing";
  const isDocs = screen === "docs";
  const isImage = screen === "image";
  const isSocial = screen === "social";
  const active = screen === "home" ? "portfolio" : screen;

  const goHome = () => {
    setBlogPost(null);
    setScreen("home");
  };

  const openGenerator = (key) => {
    setBlogPost(null);
    setScreen(key);
  };

  const reset = () => {
    setBlogPost(null);
    if (isBlog) {
      localStorage.removeItem(BLOG_STORAGE_KEY);
      setBlogModel(defaultBlog);
    } else if (isWebsite) {
      localStorage.removeItem(WEBSITE_STORAGE_KEY);
      setWebsiteModel(defaultWebsite);
    } else if (isLanding) {
      localStorage.removeItem(LANDING_STORAGE_KEY);
      setLandingModel(defaultLanding);
    } else if (isDocs) {
      localStorage.removeItem(DOCS_STORAGE_KEY);
      setDocsModel(defaultDocs);
    } else if (isImage) {
      localStorage.removeItem(IMAGE_STORAGE_KEY);
      setImageModel(defaultImage);
    } else if (isSocial) {
      localStorage.removeItem(SOCIAL_STORAGE_KEY);
      setSocialModel(defaultSocial);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setPortfolioModel(defaultPortfolio);
    }
  };

  const loadSample = () => {
    setBlogPost(null);
    if (isBlog) setBlogModel(structuredClone(sampleBlog));
    else if (isWebsite) setWebsiteModel(structuredClone(sampleWebsite));
    else if (isLanding) setLandingModel(structuredClone(sampleLanding));
    else if (isDocs) setDocsModel(structuredClone(sampleDocs));
    else if (isImage) setImageModel(structuredClone(sampleImage));
    else if (isSocial) setSocialModel(structuredClone(sampleSocial));
    else setPortfolioModel(structuredClone(samplePortfolio));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title">
          <span className="app-logo" aria-hidden="true">
            N
          </span>
          <div className="app-title-text">
            <h1>Naytak Generator</h1>
            <p>
              {screen === "home"
                ? "Choose a generator"
                : GENERATORS[active].title}
            </p>
          </div>
        </div>
        <div className="app-header-actions">
          <ThemeToggle />
          {screen !== "home" && (
            <>
              <Button variant="light" size="sm" onClick={goHome}>
                <IconHome size={16} /> Home
              </Button>
              <Button variant="light" size="sm" onClick={loadSample}>
                <IconSparkles size={16} /> Load sample
              </Button>
              <Button variant="ghost" size="sm" onClick={reset}>
                <IconRefresh size={16} /> Reset
              </Button>
            </>
          )}
        </div>
      </header>

      <main
        data-mobile-view={mobileView}
        className={`app-main${isWebsite || isImage || isSocial ? " app-main--editor" : ""}`}>
        <Suspense
          fallback={<div className="app-loading">Loading generator…</div>}>
          {screen === "home" ? (
            <Launcher onSelect={openGenerator} />
        ) : isWebsite ? (
          <WebsiteEditor model={websiteModel} setModel={setWebsiteModel} />
        ) : isImage ? (
          <ImageEditor model={imageModel} setModel={setImageModel} />
        ) : isSocial ? (
          <SocialStudio model={socialModel} setModel={setSocialModel} />
        ) : (
          <>
            <div className="app-mobile-tabs" role="tablist" aria-label="View">
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === "edit"}
                className={`app-mobile-tab${mobileView === "edit" ? " is-active" : ""}`}
                onClick={() => setMobileView("edit")}>
                Edit
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === "preview"}
                className={`app-mobile-tab${mobileView === "preview" ? " is-active" : ""}`}
                onClick={() => setMobileView("preview")}>
                Preview
              </button>
            </div>
            <aside className="app-wizard">
              {isBlog ? (
                <BlogWizard
                  model={blogModel}
                  setModel={setBlogModel}
                  pristine={isSame(blogModel, defaultBlog)}
                  onLoadSample={loadSample}
                  onFocusSection={focusSection}
                />
              ) : isLanding ? (
                <LandingWizard
                  model={landingModel}
                  setModel={setLandingModel}
                  pristine={isSame(landingModel, defaultLanding)}
                  onLoadSample={loadSample}
                  onFocusSection={focusSection}
                />
              ) : isDocs ? (
                <DocsWizard
                  model={docsModel}
                  setModel={setDocsModel}
                  pristine={isSame(docsModel, defaultDocs)}
                  onLoadSample={loadSample}
                  onFocusSection={focusSection}
                />
              ) : (
                <PortfolioWizard
                  model={portfolioModel}
                  setModel={setPortfolioModel}
                  pristine={isSame(portfolioModel, defaultPortfolio)}
                  onLoadSample={loadSample}
                  onFocusSection={focusSection}
                />
              )}
            </aside>

            <section className="app-preview" aria-label="Live preview">
              <div className="preview-toolbar">
                <span className="preview-label">Live preview</span>
                <SegmentedControl
                  size="sm"
                  options={DEVICES}
                  value={device}
                  onChange={setDevice}
                />
              </div>
              <div ref={stageRef} className={`preview-stage stage-${device}`}>
                {isBlog ? (
                  <BlogPreview
                    key={device}
                    model={blogModel}
                    postIndex={blogPost}
                    onSelectPost={setBlogPost}
                  />
                ) : isLanding ? (
                  <LandingSite key={device} model={landingModel} />
                ) : isDocs ? (
                  <DocsSite key={device} model={docsModel} />
                ) : (
                  <PortfolioPreview key={device} model={portfolioModel} />
                )}
              </div>
            </section>
          </>
        )}
        </Suspense>
      </main>
    </div>
  );
}
