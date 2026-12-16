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
import { docsSlug } from "../model/docs.js";
import { generateDocsSite } from "../generator/docsGenerator.js";
import { downloadFilesAsZip } from "../generator/downloadZip.js";
import { validateDocsStep } from "./docsValidation.js";
import { StepHeader, FirstRunBanner } from "./ui.jsx";
import DocsSiteStep from "./steps/docsSiteStep.jsx";
import DocsContentStep from "./steps/docsContentStep.jsx";
import DocsThemeStep from "./steps/docsThemeStep.jsx";
import DocsExportStep from "./steps/docsExportStep.jsx";

const STEP_DEFS = [
  {
    title: "Site",
    desc: "Name your knowledge base and set its tagline.",
    anchor: "top",
    component: DocsSiteStep,
  },
  {
    title: "Content",
    desc: "Add the sections and pages for your documentation.",
    anchor: ".dc-main",
    component: DocsContentStep,
  },
  {
    title: "Theme",
    desc: "Pick fonts and the look of your docs site.",
    anchor: "top",
    component: DocsThemeStep,
  },
  {
    title: "Export",
    desc: "Review and download your docs as a static site.",
    anchor: null,
    component: DocsExportStep,
  },
];

export default function DocsWizard({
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
    () => validateDocsStep(step, model),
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
    const files = generateDocsSite(model);
    const slug = docsSlug(model);
    downloadFilesAsZip(files, `${slug}.zip`);
    toast.success(`Your docs are downloading — ${slug}.zip`);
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
