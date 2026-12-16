import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Button,
  Steps,
  IconArrowLeft,
  IconArrowRight,
  toast,
} from "naytak-react-ui";
import { updatePath } from "../model/portfolio.js";
import {
  generatePortfolioSite,
  portfolioSlug,
} from "../generator/htmlGenerator.js";
import { downloadFilesAsZip } from "../generator/downloadZip.js";
import { validateStep } from "./validation.js";
import { StepHeader, FirstRunBanner } from "./ui.jsx";
import ProfileStep from "./steps/profileStep.jsx";
import ContentStep from "./steps/contentStep.jsx";
import ProjectsStep from "./steps/projectsStep.jsx";
import ThemeStep from "./steps/themeStep.jsx";
import ColorStep from "./steps/colorStep.jsx";
import ReviewStep from "./steps/reviewStep.jsx";

const STEP_DEFS = [
  {
    title: "Profile",
    desc: "Tell visitors who you are — your name, role, and how to reach you.",
    anchor: "#pf-hero",
    component: ProfileStep,
  },
  {
    title: "Content",
    desc: "Write your bio and list the skills you want to highlight.",
    anchor: "#pf-about",
    component: ContentStep,
  },
  {
    title: "Work",
    desc: "Showcase the projects and experience you're proud of.",
    anchor: "#pf-projects",
    component: ProjectsStep,
  },
  {
    title: "Theme",
    desc: "Choose fonts and layout that fit your personal style.",
    anchor: "#pf-hero",
    component: ThemeStep,
  },
  {
    title: "Color",
    desc: "Pick an accent palette for buttons, links, and highlights.",
    anchor: "#pf-hero",
    component: ColorStep,
  },
  {
    title: "Export",
    desc: "Review everything, then download your ready-to-host site.",
    anchor: null,
    component: ReviewStep,
  },
];

export default function PortfolioWizard({
  model,
  setModel,
  pristine,
  onLoadSample,
  onFocusSection,
}) {
  const [step, setStep] = useState(0);
  const firstFocus = useRef(true);
  // On step change, nudge the live preview to the matching section.
  useEffect(() => {
    if (firstFocus.current) {
      firstFocus.current = false;
      return;
    }
    onFocusSection?.(STEP_DEFS[step].anchor);
  }, [step, onFocusSection]);
  const [attempted, setAttempted] = useState(false);
  const update = (path, value) => setModel((m) => updatePath(m, path, value));
  const StepComponent = STEP_DEFS[step].component;
  const last = step === STEP_DEFS.length - 1;
  const validation = useMemo(() => validateStep(step, model), [step, model]);
  const fieldErrors = useMemo(() => {
    const map = {};
    for (const e of validation.errors) map[e.path] = e.message;
    return map;
  }, [validation]);

  const goTo = (i) => {
    setAttempted(false);
    setStep(i);
  };

  const attemptNext = () => {
    if (last) {
      handleDone();
      return;
    }
    if (!validation.ok) {
      setAttempted(true);
      toast.error(validation.errors[0].message);
      return;
    }
    setAttempted(false);
    setStep((s) => s + 1);
  };

  const handleDone = () => {
    if (!last) return;
    const files = generatePortfolioSite(model);
    const slug = portfolioSlug(model);
    downloadFilesAsZip(files, `${slug}.zip`);
    toast.success(`Your portfolio is downloading — ${slug}.zip`);
  };

  return (
    <div className="wizard">
      <div className="wz-steps-scroll">
        <Steps
          steps={STEP_DEFS.map((s) => ({ title: s.title }))}
          active={step}
          onChange={goTo}
          size="sm"
        />
      </div>
      <div className="wizard-body">
        {pristine && step === 0 && (
          <FirstRunBanner onLoadSample={onLoadSample} />
        )}
        <StepHeader
          index={step}
          total={STEP_DEFS.length}
          title={STEP_DEFS[step].title}
          desc={STEP_DEFS[step].desc}
        />
        {attempted && !validation.ok && (
          <Alert
            color="danger"
            title="Almost there"
            showIcon
            className="wz-error">
            <ul className="wz-error-list">
              {validation.errors.map((e) => (
                <li key={e.path}>{e.message}</li>
              ))}
            </ul>
          </Alert>
        )}
        <StepComponent
          model={model}
          setModel={setModel}
          update={update}
          fieldErrors={attempted ? fieldErrors : {}}
        />
      </div>
      <div className="wizard-footer">
        <Button
          variant="ghost"
          disabled={step === 0}
          onClick={() => goTo(step - 1)}>
          <IconArrowLeft size={18} /> Back
        </Button>
        <Button variant="primary" onClick={attemptNext}>
          {last ? "Done" : "Next"} <IconArrowRight size={18} />
        </Button>
      </div>
    </div>
  );
}
