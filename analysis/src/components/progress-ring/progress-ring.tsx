import './progress-ring.css';
import {
  Box,
  CircularProgress,
  CircularProgressProps,
  Typography,
} from '@vantage/ampersand-ui';
import { Noop } from '@vantage/core-components';
import { useMount, useTimeout } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { MAX_WAIT_TIME, ONE_CIRCLE_ANIMATION_DURATION } from './time-consts';
import { useProgressRing } from './use-progress-ring';

export type BootStage = 'booted' | 'booting' | 'waiting';

interface Props<T> {
  value: number;
  size?: number;
  color: CircularProgressProps['color'];
  progressDuration?: number;
  AnimatedComponent?: React.FC<T | {}>;
  animatedComponentProps?: T | {};
  bootAnimation?: {
    readySignal: boolean;
    onBootAnimationEnd: () => void;
  };
  getBootStage?: (bootingStage: BootStage) => void;
  primaryText?: string;
  secondaryText?: string;
  primaryComponent?: ReactNode;
  secondaryComponent?: ReactNode;
}

export const ProgressRing = <T,>(props: Props<T>) => {
  const {
    size,
    color = 'success',
    value = 0,
    progressDuration,
    bootAnimation,
    getBootStage,
    primaryText,
    secondaryText,
    animatedComponentProps = {},
    AnimatedComponent = Noop,
    primaryComponent,
    secondaryComponent,
  } = props;
  const hasBootAnimation = !isEmpty(bootAnimation);
  const [bootProgress, updateBootProgress] = useState(0);
  const [bootingStage, updateBootingStage] = useState<BootStage>(
    hasBootAnimation ? 'booting' : 'booted'
  );
  const { ringSize, primaryFontSize, contentPadding } = useProgressRing({
    size,
  });

  const circleRef = useRef<HTMLElement>(null);
  const registerCircleAnimationCallbackOnce = (cb: () => void) => {
    const circleElement = circleRef.current?.querySelector(
      '.AmpCircularProgress-circle'
    );
    if (circleElement) {
      const onceCB = () => {
        cb();
        circleElement.removeEventListener('transitionend', onceCB);
      };
      circleElement.addEventListener('transitionend', onceCB);
    } else {
      cb();
    }
  };

  useMount(() => {
    if (!hasBootAnimation) return;
    updateBootProgress(100);
    registerCircleAnimationCallbackOnce(() => {
      updateBootingStage('waiting');
    });
  });

  useEffect(() => {
    getBootStage?.(bootingStage);
  }, [bootingStage, getBootStage]);

  useEffect(() => {
    if (!hasBootAnimation) return;
    if (bootAnimation.readySignal && bootingStage === 'waiting') {
      updateBootProgress(0);
      registerCircleAnimationCallbackOnce(() => {
        updateBootingStage('booted');
      });
    }
  }, [hasBootAnimation, bootAnimation?.readySignal, bootingStage]);

  useTimeout(() => {
    if (!hasBootAnimation) return;
    if (bootingStage === 'booted') return;
    updateBootingStage('booted');
  }, ONE_CIRCLE_ANIMATION_DURATION + MAX_WAIT_TIME);

  const isBooted = bootingStage === 'booted';

  useEffect(() => {
    if (!hasBootAnimation) return;
    if (isBooted) {
      bootAnimation.onBootAnimationEnd();
    }
  }, [bootAnimation, hasBootAnimation, isBooted]);

  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress
        sx={{ position: 'absolute', color: 'stroke.border' }}
        variant="determinate"
        aria-hidden="true"
        value={100}
        size={ringSize}
        thickness={3.6}
        className="progress-ring-bg"
      />
      <CircularProgress
        ref={circleRef}
        sx={(theme) => ({
          circle: {
            transition: theme.transitions.create('stroke-dashoffset', {
              duration: isBooted
                ? progressDuration
                : ONE_CIRCLE_ANIMATION_DURATION,
            }),
          },
        })}
        variant="determinate"
        aria-hidden="true"
        value={isBooted ? (value >= 0 ? value : 0) : bootProgress}
        color={isBooted ? color : 'info'}
        size={ringSize}
        thickness={3.6}
      ></CircularProgress>

      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          padding: contentPadding,
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          '@media (forced-colors: active)': {
            color: 'CanvasText',
          },
        }}
      >
        {primaryComponent ? (
          primaryComponent
        ) : primaryText ? (
          <AnimatedComponent {...animatedComponentProps}>
            <Typography
              variant="regularTitle"
              className="primary-text"
              sx={{ fontSize: primaryFontSize }}
            >
              {primaryText}
            </Typography>
          </AnimatedComponent>
        ) : undefined}
        {secondaryComponent ? (
          secondaryComponent
        ) : secondaryText ? (
          <AnimatedComponent {...animatedComponentProps}>
            <Typography
              variant="regularBody"
              align="center"
              className="secondary-text"
            >
              {secondaryText}
            </Typography>
          </AnimatedComponent>
        ) : undefined}
      </Box>
    </Box>
  );
};
