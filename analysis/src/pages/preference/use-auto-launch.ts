import { GlobalContext } from '@contexts/global';
import { getAutoLaunchStatus, setAutoLaunchStatus } from '@vantage/core-bridge';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext } from 'react';

export interface AutoLaunchCacheState {
  toggleValue: boolean;
  isDirty: boolean;
}

export const useAutoLaunch = () => {
  const { hyp } = useContext(GlobalContext);
  const [state, setState] = useLocalForageState<AutoLaunchCacheState>(
    '[LocalStorageKey] StartupAutoLaunchToggle',
    {
      toggleValue: false,
      isDirty: false,
    }
  );

  const available =
    Boolean(hyp['EnableLaunchVantageWhenStartUp']) || state!.isDirty;

  useMount(() => {
    getAutoLaunchStatus().then((res) => {
      setState({
        toggleValue: Boolean(res?.toggleValue),
        isDirty: state!.isDirty,
      });
    });
  });

  useUpdateEffect(() => {
    if (!available || isNull(state)) return;
    setAutoLaunchStatus(state.toggleValue);
  }, [state]);

  const setAutoLaunch = useMemoizedFn((toggleValue: boolean) => {
    setState({ toggleValue, isDirty: true });
  });

  return { state, setAutoLaunch, available };
};
