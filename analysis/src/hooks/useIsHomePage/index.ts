import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';
import { useLocation } from 'react-router';

export const useIsHomePage = () => {
  const { info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const location = useLocation();
  const cn = info.os.country === 'CN' || isZYMachine;

  return (
    location.pathname === '/' &&
    !new URL(`https://dummy${location.search}`).searchParams.has('protocol') &&
    !cn
  );
};
