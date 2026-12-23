import { GlobalContext } from '@contexts/global';
import { getIsEntitled } from '@contracts/modern-preload';
import { useWinRTNetwork } from '@vantage/core-hooks';
import { useCounter, useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { noop } from 'es-toolkit/function';
import { useContext, useRef, useState } from 'react';

export const useModernPreloadSyncCapability = () => {
  const { hyp } = useContext(GlobalContext);
  const enableModernPreload = !hyp['DisableModernPreload'];

  return {
    MySoftware: enableModernPreload,
  };
};

export const useModernPreloadCapability = () => {
  const [entitled, setEntitled] = useState<boolean | undefined>(undefined);
  const { online } = useWinRTNetwork();
  const { hyp, info } = useContext(GlobalContext);
  const { hw, os } = info;
  const isOpenEntrance = !!hyp['MPDisplayEntrance'];
  const { MySoftware: syncAvailable } = useModernPreloadSyncCapability();

  const [counter, { inc }] = useCounter(0);
  const running = useRef(false);
  const onRefreshCapability = useMemoizedFn(() => {
    if (syncAvailable && !running.current && counter < 4 && !isOpenEntrance) {
      running.current = true;
      inc();
      getIsEntitled(hw.deviceId, import.meta.env.PUBLIC_APP_VERSION)
        .then((response) => {
          setEntitled(Boolean(response.result));
        })
        .catch(noop)
        .finally(() => {
          running.current = false;
        });
    }
  });

  useMount(onRefreshCapability);
  useUpdateEffect(() => {
    if (entitled === undefined && online) {
      onRefreshCapability();
    }
  }, [online]);

  return {
    isAvailable:
      online && !os.isSMode && syncAvailable && (entitled || isOpenEntrance),
  };
};
