import { NavigationContext } from '@contexts/navigation';
import { TutorialContext } from '@contexts/tutorial';
import { useDialog } from '@hooks/useDialog';
import { useMaxQuery, useMinQuery, useStep } from '@vantage/core-hooks';
import { useKeyPress, useMemoizedFn } from 'ahooks';
import { remove } from 'es-toolkit/compat';
import { useContext, useEffect, useMemo, useRef } from 'react';

import { useItemLoadStatus } from '../app-event/use-send-app-event';
import { useTutorialChecking } from './use-tutorial';

export const useAppTutorial = ({
  outerStepsConfig,
}: {
  outerStepsConfig: TutorialProps;
}) => {
  const { action, event } = useContext(TutorialContext);
  const { eventEmitter, mode: navMode } = useContext(NavigationContext);
  const dialog = useDialog();
  const { highlights: config, mode } = outerStepsConfig;

  let stepsConfig = Array.from(config.entries())
    .map(([k, v]) => {
      v.key = k;
      return v;
    })
    .filter((step) => document.querySelector(step.highlights[0].selector));
  if (mode === 'total') {
    stepsConfig = remove(stepsConfig as TutorialConfig[], (v, _, arr) => {
      if (v.key === 'leftNavigation-LenovoSmartPerformance') {
        return !(arr as TutorialConfig[]).find(
          (s) => s.key === 'leftNavigation-LenovoIdentityAdvisor'
        );
      }
      return true;
    });
  }
  const [currentStep, { canNext, canPrevious, next, previous }] = useStep(
    stepsConfig.length
  );
  const isFinishStep =
    stepsConfig[currentStep - 1]?.key === 'appBar-accountButton';
  const { expanded } = useContext(NavigationContext);
  const lowerLG = useMaxQuery('lg');
  const upperXL = useMinQuery('xl');
  const initiallyExpanded = useRef(expanded.current);
  const { paritalTutorial } = useTutorialChecking();

  const tutorialDict: Record<string, TutorialId> = {
    partial: paritalTutorial.tutorialId,
    total: 'FullTutorialWithoutLandingPage',
  };

  const metrics: TutorialMetrics = useMemo(
    () => ({ TutorialId: tutorialDict[mode] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode]
  );

  useItemLoadStatus('d', 'AppTutorial', metrics);

  useEffect(() => {
    if (stepsConfig[currentStep - 1]?.key === 'appBar-accountButton') {
      action.current.push('keepAccountMenu');
    } else {
      remove(action.current, (a) => a === 'keepAccountMenu');
    }
    event.emit('stepChange');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, stepsConfig]);

  const updatePosition = useMemoizedFn((name: string, position: Placement) => {
    if (config.get(name)) {
      config.get(name)!.placement = position;
    }
  });

  useEffect(() => {
    if (lowerLG) {
      updatePosition('leftNavigation', 'center');
      updatePosition('leftNavigation-DeviceSettings', 'bottom-start');
      updatePosition('leftNavigation-Support', 'top-start');
      updatePosition('leftNavigation-SmartCare', 'top-start');
      updatePosition('leftNavigation-LenovoQira', 'top-start');
      updatePosition('leftNavigation-LenovoIdentityAdvisor', 'top-start');
      updatePosition('leftNavigation-LenovoSmartPerformance', 'top-start');
    } else {
      updatePosition('leftNavigation', 'right');
      updatePosition('leftNavigation-DeviceSettings', 'right-start');
      updatePosition('leftNavigation-Support', 'right');
      updatePosition('leftNavigation-SmartCare', 'right');
      updatePosition('leftNavigation-LenovoQira', 'right');
      updatePosition('leftNavigation-LenovoIdentityAdvisor', 'right');
      updatePosition('leftNavigation-LenovoSmartPerformance', 'right');
    }
  }, [lowerLG, updatePosition]);

  const start = useMemoizedFn(() => {
    if (isFinishStep) {
      remove(action.current, (a) => a === 'keepNavigation');
    } else if (!action.current.includes('keepNavigation')) {
      action.current.push('keepNavigation');
    }
    eventEmitter.emit({ reason: 'reset', value: !isFinishStep });
  });

  const restoreNavigation = useMemoizedFn(() => {
    remove(action.current, (a) => a === 'keepNavigation');
    eventEmitter.emit({
      reason: 'reset',
      value: navMode.current === 'sticky' ? initiallyExpanded.current : upperXL,
    });
  });

  const close = useMemoizedFn(() => {
    action.current = [];
    event.emit('close');
    dialog.closeTutorial();
  });

  useEffect(() => {
    if (stepsConfig.length === 0) {
      close();
      return;
    }
    return restoreNavigation;
  }, [close, mode, restoreNavigation, stepsConfig.length]);

  useEffect(() => {
    if (stepsConfig.length > 0) {
      start();
    }
  }, [isFinishStep, mode, start, stepsConfig.length]);

  const nextStep = () => {
    if (canNext) {
      next();
    } else {
      close();
    }
  };

  const previousStep = () => {
    if (canPrevious) {
      previous();
    } else {
      close();
    }
  };

  useKeyPress(
    'esc',
    (event) => {
      event.stopPropagation();
      close();
    },
    { useCapture: true }
  );

  return {
    close,
    currentStep,
    metrics,
    mode,
    nextStep,
    previousStep,
    start,
    stepQuantity: stepsConfig.length,
    stepsConfig,
    tutorialStep: currentStep - 1,
  };
};
