import { useLocalForage } from '@vantage/core-hooks';
import { useCreation, useMount } from 'ahooks';
import { cloneDeep } from 'es-toolkit/object';

export const useLaunchInfo = () => {
  const LAUNCH_INFO_KEY = 'LaunchInfo';
  const { getItem, setItem } = useLocalForage();
  const launchInfo = useCreation(() => {
    const info = (cloneDeep(getItem(LAUNCH_INFO_KEY)) as LaunchInfo) ?? {
      launchCount: 0,
    };
    info.launchCount += 1;
    return info;
  }, []);

  useMount(() => {
    setItem(LAUNCH_INFO_KEY, launchInfo);
  });
  return launchInfo;
};
