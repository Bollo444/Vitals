import { sendContract } from '@vantage/core-bridge';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useMount } from 'ahooks';

export interface BridgeState {
  available: boolean;
  status: boolean;
}

export const useLenovoServiceBridge = () => {
  const [cache, setCache] = useLocalForageState<BridgeState>(
    '[LocalStorageKey] LenovoServiceBridgeStatus',
    {
      available: false,
      status: false,
    }
  );

  const lsbState = cache ?? {
    available: false,
    status: false,
  };

  const getLSBStatus = useMemoizedFn((): Promise<boolean | undefined> => {
    return sendContract({
      contract: 'Lenovo.Service.Bridge.Addin',
      command: 'Get-Status',
    })
      .then((resp: { serviceIsRunning: boolean }) => {
        return resp.serviceIsRunning;
      })
      .catch(() => {
        return undefined;
      });
  });

  const setLsbStatus = useMemoizedFn((val: boolean): Promise<boolean> => {
    return sendContract({
      contract: 'Lenovo.Service.Bridge.Addin',
      command: val ? 'Enable-WebServer' : 'Disable-WebServer',
    })
      .then((resp: string) => {
        if (resp) {
          const s = {
            available: true,
            status: val,
          };
          setCache(s);
          return Boolean(resp);
        }
        return false;
      })
      .catch(() => false);
  });

  useMount(() => {
    getLSBStatus().then((val: boolean | undefined) => {
      const s = {
        available: false,
        status: false,
      };

      if (val !== undefined) {
        s.available = true;
        s.status = val;
      }
      setCache(s);
    });
  });

  return {
    lsbState,
    setLsbStatus,
  };
};
