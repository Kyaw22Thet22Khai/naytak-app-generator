import { useMemo, useState } from "react";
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
import DocsSiteStep from "./steps/docsSiteStep.jsx";
import DocsContentStep from "./steps/docsContentStep.jsx";
import DocsThemeStep from "./steps/docsThemeStep.jsx";
import DocsExportStep from "./steps/docsExportStep.jsx";

const STEP_DEFS = [
  { title: "Site", component: DocsSiteStep },
  { title: "Content", component: DocsContentStep },
  { title: "Theme", component: DocsThemeStep },
  { title: "Export", component: DocsExportStep },
];

export default function DocsWizard({ model, setModel }) {
  const [step, setStep] = useState(0);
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
