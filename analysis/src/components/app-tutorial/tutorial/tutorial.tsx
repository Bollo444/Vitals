import { Step } from './step';
import { type TutorialProps, useTutorial } from './use-tutorial';

export const Tutorial = ({
  currentStep,
  onError,
  open,
  steps,
}: TutorialProps) => {
  const { handleError, step } = useTutorial({
    currentStep,
    onError,
    open,
    steps,
  });

  if (!step) return null;

  return (
    <Step
      active={open && step === steps[currentStep]}
      onError={handleError}
      step={step}
    ></Step>
  );
};
