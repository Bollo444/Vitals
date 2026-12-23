import { GlobalContext } from '@contexts/global';
import { useWinRTNetwork } from '@vantage/core-hooks';
import { useContext } from 'react';

export const useLoginCapability = () => {
  const { online } = useWinRTNetwork();
  const { hyp } = useContext(GlobalContext);

  return {
    isLoginSupported: online && hyp['LenovoId'] !== false,
  };
};
