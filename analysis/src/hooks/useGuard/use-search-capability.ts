import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

const useSearchCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();

  return () => {
    return {
      Search: hyp['AppSearch'] === true && !isZYMachine,
    };
  };
};

export { useSearchCapability };
