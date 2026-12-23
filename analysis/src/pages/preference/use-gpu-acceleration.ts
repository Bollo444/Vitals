import { GlobalContext } from '@contexts/global';
import { useLogger } from '@hooks/useLogger';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useMount } from 'ahooks';
import { isBoolean } from 'es-toolkit/predicate';
import { useContext } from 'react';

export const useGpuAcceleration = () => {
  const { hyp } = useContext(GlobalContext);
  const { error } = useLogger();
  const shell = window.chrome.webview.hostObjects.vantageAPI.Shell;

  const available = Boolean(hyp['ShowGpuAcceleration']);
  const [stateCache, setStateCache] = useLocalForageState<boolean>(
    '[LocalStorageKey] GpuAccelerationEnabled',
    true
  );

  useMount(() => {
    if (available) {
      shell
        .GetGpuAccelerationEnabled()
        .then((res: boolean) => {
          if (isBoolean(res)) {
            setStateCache(res);
          }
        })
        .catch((err: Error) => {
          error(`Failed to get GPU acceleration status: ${err.message}`);
        });
    }
  });

  const state = stateCache ?? true;

  const onToggle = useMemoizedFn((toggleValue: boolean) => {
    shell
      .SetGpuAccelerationEnabled(toggleValue)
      .then((success: boolean) => {
        if (success) {
          setStateCache(toggleValue);
        } else {
          error('Failed to set GPU acceleration state');
        }
      })
      .catch((err: Error) => {
        error(`Failed to set GPU acceleration: ${err.message}`);
      });
  });

  return { available, onToggle, state };
};
