import { GlobalContext } from '@contexts/global';
import { useGamingSystem } from '@hooks/useSegment';
import { useContext } from 'react';

const useMiniGamingCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);
  const { isPreGenX } = useGamingSystem();
  const enable = Boolean(hyp['MiniGaming']) && isPreGenX;

  return () => {
    return {
      Gaming: enable,
      GamingAutoClose: enable,
      GamingLEDLighting: enable,
      GamingLighting0: enable,
      GamingLighting1: enable,
      GamingLighting2: enable,
      GamingLighting3: enable,
      GamingMacroKey: enable,
      GamingNetworkBoost: enable,
    };
  };
};

export { useMiniGamingCapability };
