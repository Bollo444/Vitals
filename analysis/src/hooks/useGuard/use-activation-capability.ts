import { GlobalContext } from '@contexts/global';
import { useActivationCode } from '@hooks/useActivationCode';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

const useActivationCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);
  return () => {
    return {
      Activation: Boolean(hyp['ActivationEnabled']),
    };
  };
};

const useActivationFeaturesCapability: () => () => Promise<
  Partial<Record<RouteID, boolean>>
> = () => {
  const { getActivatedFeatures } = useActivationCode();
  const { isZYMachine } = useZYMachine();

  return async () => {
    const result = await getActivatedFeatures();
    return {
      SmartMeeting: result.includes('__smartmute') && !isZYMachine,
    };
  };
};

export { useActivationCapability, useActivationFeaturesCapability };
