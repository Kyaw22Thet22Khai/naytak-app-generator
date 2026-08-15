import { useState } from "react";
import {
  Button,
  SegmentedControl,
  IconRefresh,
  IconSparkles,
} from "naytak-react-ui";
import {
  defaultPortfolio,
  samplePortfolio,
  STORAGE_KEY,
} from "./model/portfolio.js";
import { usePersistedModel } from "./persist/usePersistedModel.js";
import PortfolioWizard from "./wizard/portfolioWizard.jsx";
import PortfolioPreview from "./preview/portfolioPreview.jsx";
import "./preview/sectionThemes.css";
import "./app.css";

const DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "tablet", label: "Tablet" },
  { value: "mobile", label: "Mobile" },
];

export default function App() {
  const [model, setModel] = usePersistedModel(defaultPortfolio);
  const [device, setDevice] = useState("desktop");

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setModel(defaultPortfolio);
  };

  const loadSample = () => setModel(structuredClone(samplePortfolio));

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title">
          <span className="app-logo" aria-hidden="true">
            N
          </span>
          <div className="app-title-text">
            <h1>Naytak App Generator</h1>
            <p>Portfolio · Phase 1</p>
          </div>
        </div>
        <div className="app-header-actions">
          <Button variant="light" size="sm" onClick={loadSample}>
            <IconSparkles size={16} /> Load sample
          </Button>
          <Button variant="ghost" size="sm" onClick={reset}>
            <IconRefresh size={16} /> Reset
          </Button>
        </div>
      </header>

      <main className="app-main">
        <aside className="app-wizard">
          <PortfolioWizard model={model} setModel={setModel} />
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
          <div className={`preview-stage stage-${device}`}>
            <PortfolioPreview key={device} model={model} />
          </div>
        </section>
      </main>
    </div>
  );
}
