import { useMemoizedFn } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { useEffect, useState } from 'react';

export interface StepProps {
  component: React.ReactNode;
  highlights: {
    onPost?: () => Promise<void> | void;
    onPre?: () => Promise<void> | void;
    selector: string;
    style?: {
      hasRadius?: boolean;
      /**
       * margin between target spot and highlight spot, 1 means 8px
       */
      margin?: number;
      usePillRadius?: boolean;
    };
    viewportOffset?: [number, number, number, number];
  }[];
  placement: Placement;
}

export interface TutorialProps {
  currentStep: number;
  onError?: (err: Error) => void;
  open: boolean;
  steps: StepProps[];
}

export const useTutorial = ({
  currentStep,
  onError,
  open,
  steps,
}: TutorialProps) => {
  const [step, updateStep] = useState<null | StepProps>(null);

  const handleError = useMemoizedFn((desc: Error) => {
    updateStep(null);
    onError?.(desc);
  });

  useEffect(() => {
    if (!open) {
      updateStep(null);
      return;
    }
    if (isEmpty(steps) || currentStep >= steps.length) {
      handleError(new RangeError('Invalid steps or step index'));
      return;
    }

    updateStep(steps[currentStep]);
  }, [currentStep, handleError, open, steps]);

  return {
    handleError,
    step,
  };
};
