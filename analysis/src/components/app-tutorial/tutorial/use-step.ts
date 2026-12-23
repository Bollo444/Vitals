import { autoUpdate } from '@floating-ui/react';
import { useTheme } from '@vantage/ampersand-ui';
import {
  useAsyncEffect,
  useDebounceFn,
  useMemoizedFn,
  useMount,
  useUnmount,
} from 'ahooks';
import { useEffect, useRef, useState } from 'react';

import { type StepProps } from './use-tutorial';
import { useTutorialViewport } from './use-tutorial-viewport';

export interface SpotStyle {
  borderRadiusX: string;
  borderRadiusY: string;
  height: string;
  left: string;
  top: string;
  width: string;
}

export const useStep = ({
  active,
  onError,
  step,
}: {
  active: boolean;
  onError: (error: Error) => void;
  step: StepProps;
}) => {
  const [spotIndex, updateSpotIndex] = useState(0);
  const [showFloater, updateShowFloater] = useState(false);
  const timerRef = useRef<null | number>(null);
  const positionCleanupRef = useRef<(() => void) | null>(null);
  const inViewport = useTutorialViewport();
  const theme = useTheme();
  const [preparedStep, updatePreparedStep] = useState<null | {
    step: StepProps;
  }>(null);
  const currentStep = preparedStep?.step ?? null;
  const DEFAULT_STYLE = {
    borderRadiusX: '0',
    borderRadiusY: '0',
    height: '0',
    left: '0',
    top: '0',
    width: '0',
  };
  const [spot, updateSpot] = useState<null | {
    index: number;
    preparedStep: NonNullable<typeof preparedStep>;
    style: SpotStyle;
  }>(null);

  const stopPositionTracking = useMemoizedFn(() => {
    positionCleanupRef.current?.();
    positionCleanupRef.current = null;
  });

  const { cancel, run } = useDebounceFn(
    () => {
      if (!active || !preparedStep) return;
      const { highlights } = preparedStep.step;
      const spotLength = highlights.length;
      const { selector, style, viewportOffset } = highlights[spotIndex];
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) {
        onError(new Error('selector not found'));
        return;
      }
      const targetInViewport = inViewport({ target, viewportOffset });
      const accountMenu = document.getElementById('appBar-accountMenu');
      if (
        !targetInViewport ||
        (accountMenu?.contains(target) &&
          !inViewport({
            rootTargetId: 'appBar-accountMenu',
            target,
            viewportOffset,
          }))
      ) {
        target.scrollIntoView({
          behavior: 'instant',
          block: 'end',
          inline: 'nearest',
        });
      }
      stopPositionTracking();
      const updatePosition = () => {
        const rect = target.getBoundingClientRect();
        const m = parseFloat(theme.spacing(String(style?.margin ?? 0)));
        const [radiusXValue, radiusYValue] =
          getComputedStyle(target).borderTopLeftRadius.split(' ');
        const resolveRadius = (value: string | undefined, size: number) => {
          const radiusValue = value ?? radiusXValue;
          const radius = parseFloat(radiusValue);
          return radiusValue.endsWith('%') ? (radius * size) / 100 : radius;
        };
        const pillRadius = `${(rect.height + m * 2) / 2}px`;
        const borderRadiusX = style?.hasRadius
          ? style.usePillRadius
            ? pillRadius
            : `${Math.min(resolveRadius(radiusXValue, rect.width) + m, (rect.width + m * 2) / 2)}px`
          : '0';
        const borderRadiusY = style?.hasRadius
          ? style.usePillRadius
            ? pillRadius
            : `${Math.min(resolveRadius(radiusYValue, rect.height) + m, (rect.height + m * 2) / 2)}px`
          : '0';
        updateSpot({
          index: spotIndex,
          preparedStep,
          style: {
            borderRadiusX,
            borderRadiusY,
            height: `${rect.height + m * 2}px`,
            left: `${rect.left - m}px`,
            top: `${rect.top - m}px`,
            width: `${rect.width + m * 2}px`,
          },
        });
      };
      positionCleanupRef.current = autoUpdate(target, null, updatePosition, {
        // Menu positioning and transitions can settle after the resize event.
        animationFrame: true,
      });
      updateShowFloater(spotIndex === spotLength - 1);
    },
    {
      wait: 200,
    }
  );

  const handleMultiSpot = useMemoizedFn(async () => {
    const { highlights } = currentStep!;
    if (highlights[spotIndex].onPost) {
      await highlights[spotIndex].onPost!();
    }
    updateSpotIndex((pre) => pre + 1);
  });

  useAsyncEffect(async function* () {
    cancel();
    stopPositionTracking();
    updateSpot(null);
    updateShowFloater(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (currentStep) {
      const { highlights } = currentStep;
      const spotLength = highlights.length;
      const lastSpot = highlights[spotLength - 1];
      if (lastSpot.onPost) {
        await lastSpot.onPost();
        yield;
      }
    }

    updatePreparedStep({ step });
    if (step.highlights.length > 1 && !timerRef.current) {
      timerRef.current = window.setInterval(handleMultiSpot, 1500);
    }
    updateSpotIndex(0);
  }, [step]);

  useAsyncEffect(async function* () {
    if (!currentStep) return;
    const { highlights } = currentStep;
    const spotLength = highlights.length;
    if (timerRef.current && spotIndex >= spotLength - 1) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (highlights[spotIndex].onPre) {
      await highlights[spotIndex].onPre!();
      yield;
    }
    run();
  }, [preparedStep, spotIndex]);

  useEffect(
    () => () => {
      cancel();
      stopPositionTracking();
    },
    [active, cancel, preparedStep, spotIndex, stopPositionTracking]
  );

  useMount(() => {
    window.addEventListener('resize', run);
    window.addEventListener('scroll', run, true);
  });

  useUnmount(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    window.removeEventListener('resize', run);
    window.removeEventListener('scroll', run, true);
  });

  const isCurrentSpot =
    active &&
    currentStep === step &&
    spot?.preparedStep === preparedStep &&
    spot.index === spotIndex;

  return {
    currentStep,
    showFloater: isCurrentSpot && showFloater,
    spotStyle: isCurrentSpot ? spot.style : DEFAULT_STYLE,
  };
};
