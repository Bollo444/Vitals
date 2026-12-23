import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

const useSecurityCapability: () => () => {
  [key in RouteID]?: boolean;
} = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const { os } = info;
  return () => {
    const mySecurityEnabled = !(
      os.isSMode ||
      Boolean(hyp['DisableMySecurity']) ||
      isZYMachine
    );

    const onlineProtectionEnabled = !(
      os.isSMode || Boolean(hyp['DisableOnlineProtection'])
    );

    return {
      Security: mySecurityEnabled || onlineProtectionEnabled,
      MySecurity: mySecurityEnabled,
      OnlineProtection: onlineProtectionEnabled,
    };
  };
};

export { useSecurityCapability };
