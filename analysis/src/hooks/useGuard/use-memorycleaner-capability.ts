import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

export const useMemoryCleanerCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();

  return () => ({
    MemoryCleaner: !isZYMachine && hyp['MemoryCleaner'] === true,
  });
};
