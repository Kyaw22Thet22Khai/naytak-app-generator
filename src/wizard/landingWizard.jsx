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
import { landingSlug } from "../model/landing.js";
import { generateLandingSite } from "../generator/landingGenerator.js";
import { downloadFilesAsZip } from "../generator/downloadZip.js";
import { validateLandingStep } from "./landingValidation.js";
import { StepHeader, FirstRunBanner } from "./ui.jsx";
import LandingSiteStep from "./steps/landingSiteStep.jsx";
import LandingHeroStep from "./steps/landingHeroStep.jsx";
import LandingFeaturesStep from "./steps/landingFeaturesStep.jsx";
import LandingPricingStep from "./steps/landingPricingStep.jsx";
import LandingFaqContactStep from "./steps/landingFaqContactStep.jsx";
import LandingThemeStep from "./steps/landingThemeStep.jsx";
import LandingExportStep from "./steps/landingExportStep.jsx";

const STEP_DEFS = [
  {
    title: "Site",
    desc: "Set your product name and the tagline visitors see first.",
    anchor: "#ln-top",
    component: LandingSiteStep,
  },
  {
    title: "Hero",
    desc: "Craft the headline, subtext, and main call-to-action.",
    anchor: "#ln-top",
    component: LandingHeroStep,
  },
  {
    title: "Features",
    desc: "List the features that make your product shine.",
    anchor: "#ln-features",
    component: LandingFeaturesStep,
  },
  {
    title: "Pricing",
    desc: "Add pricing plans and what each one includes.",
    anchor: "#ln-pricing",
    component: LandingPricingStep,
  },
  {
    title: "FAQ & Contact",
    desc: "Answer common questions and add a way to get in touch.",
    anchor: "#ln-faq",
    component: LandingFaqContactStep,
  },
  {
    title: "Theme",
    desc: "Pick fonts and the overall visual style.",
    anchor: "#ln-top",
    component: LandingThemeStep,
  },
  {
    title: "Export",
    desc: "Review and download your finished landing page.",
    anchor: null,
    component: LandingExportStep,
  },
];

export default function LandingWizard({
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
  const validation = useMemo(
    () => validateLandingStep(step, model),
    [step, model],
  );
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
    const files = generateLandingSite(model);
    const slug = landingSlug(model);
    downloadFilesAsZip(files, `${slug}.zip`);
    toast.success(`Your landing page is downloading — ${slug}.zip`);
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
