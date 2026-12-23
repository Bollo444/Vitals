import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useSmartShareCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);

  return () => ({
    SmartShare: Boolean(hyp['SmartShare']),
  });
};

export { useSmartShareCapability };
