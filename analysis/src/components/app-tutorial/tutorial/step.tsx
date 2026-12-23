import { Box } from '@vantage/ampersand-ui';
import { type FC } from 'react';

import { Floater } from './floater';
import { Spotlight } from './spotlight';
import { useStep } from './use-step';
import { type StepProps } from './use-tutorial';

export const Step: FC<{
  active: boolean;
  onError: (error: Error) => void;
  step: StepProps;
}> = ({ active, onError, step }) => {
  const { currentStep, showFloater, spotStyle } = useStep({
    active,
    onError,
    step,
  });

  if (!currentStep) return null;

  return (
    <Box sx={{ position: 'absolute' }}>
      <Spotlight style={spotStyle}></Spotlight>
      <Floater
        component={currentStep.component}
        placement={currentStep.placement}
        show={showFloater}
        spotStyle={spotStyle}
      ></Floater>
    </Box>
  );
};
