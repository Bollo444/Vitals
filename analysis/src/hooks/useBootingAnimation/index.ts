import { ProgressRing } from '@components/progress-ring';
import { GlobalContext } from '@contexts/global';
import { Fade, type FadeProps } from '@vantage/ampersand-ui';
import { Noop } from '@vantage/core-components';
import { useContext, useState } from 'react';

type ProgressRingProps = Pick<
  React.ComponentProps<typeof ProgressRing>,
  'bootAnimation' | 'progressDuration'
>;

const FADE_IN_DURATION = 600;

export const useBootingAnimation: (
  cardReady: boolean,
  isForceEnable?: boolean
) => {
  AnimatedComponent: typeof Fade | typeof Noop;
  progressRingProps: ProgressRingProps | {};
  animatedComponentProps: FadeProps | {};
} = (cardReady, isForceEnable = false) => {
  const [booting, updateBooting] = useState(true);
  const { info } = useContext(GlobalContext);
  const isCN = info.os.country === 'CN';

  const onBootAnimationEnd = () => {
    updateBooting(false);
  };

  const isEnable = isForceEnable || isCN;

  return {
    AnimatedComponent: isEnable ? Fade : Noop,
    progressRingProps: isEnable
      ? {
          progressDuration: FADE_IN_DURATION,
          bootAnimation: {
            onBootAnimationEnd,
            readySignal: cardReady,
          },
        }
      : {},
    animatedComponentProps: isEnable
      ? {
          timeout: {
            enter: FADE_IN_DURATION,
          },
          in: !booting,
        }
      : {},
  };
};
