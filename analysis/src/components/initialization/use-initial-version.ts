import { useSendAppEvent } from '@components/app-event';
import { useHighContrast, useLocalForage } from '@vantage/core-hooks';
import { useCreation } from 'ahooks';

let once = true;

export const useInitialVersion = () => {
  const INITIAL_VERSION_KEY = '[LocalStorageKey] initialVersion';
  const { getItem, setItem } = useLocalForage();
  const hadRun = useCreation(() => Boolean(getItem(INITIAL_VERSION_KEY)), []);
  const webVersion = import.meta.env.PUBLIC_APP_VERSION;

  const sendAppEvent = useSendAppEvent();
  const highContrast = useHighContrast();

  if (!once) {
    return;
  }
  once = false;

  if (!hadRun) {
    setItem(INITIAL_VERSION_KEY, webVersion);
  }

  sendAppEvent({
    payload: {
      hasRun: hadRun!,
      highContrastEnabled: highContrast.enabled,
    },
    type: 'app-start',
  });
};
