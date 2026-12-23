import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useDiscoveryCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);

  return () => ({
    Discovery: Boolean(hyp['Discovery']),
  });
};

export { useDiscoveryCapability };
