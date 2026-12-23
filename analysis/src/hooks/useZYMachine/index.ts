import { GlobalContext } from '@contexts/global';
import { isBoolean } from 'es-toolkit/predicate';
import { useContext } from 'react';

export const useZYMachine = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { hw } = info;
  const { family } = hw;

  return {
    isZYMachine: isBoolean(hyp['ZYMachine'])
      ? hyp['ZYMachine']
      : family.includes('ZhaoYang'),
  };
};
