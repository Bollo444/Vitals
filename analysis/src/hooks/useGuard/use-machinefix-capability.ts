import { GlobalContext } from '@contexts/global';
import { checkMachineFixCapability } from '@contracts/machinefix-user';
import { useSegment } from '@hooks/useSegment';
import { useZYMachine } from '@hooks/useZYMachine';
import { useLocalForage } from '@vantage/core-hooks';
import { useContext } from 'react';

const useMachineFixCapability: () => () => Promise<
  Partial<Record<RouteID, boolean>>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { getItem, setItem } = useLocalForage();
  const { isZYMachine } = useZYMachine();
  const { isGaming } = useSegment();

  const hasCapability = async () => {
    const cachedCap = getItem('[LocalStorageKey] MachineFixUserCap');
    if (cachedCap !== null && cachedCap !== undefined) {
      return cachedCap;
    }
    const cap = await checkMachineFixCapability();
    setItem('[LocalStorageKey] MachineFixUserCap', cap);
    return cap;
  };

  return async () => {
    if (info.os.isSMode || info.hw.isArm || isZYMachine || isGaming) {
      return { MachineFix: false };
    }
    if (!hyp['EnableMachineFix']) {
      return { MachineFix: false };
    }
    return { MachineFix: await hasCapability() };
  };
};

export { useMachineFixCapability };
