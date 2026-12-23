import { useSendAppEvent } from '@components/app-event';
import { useMount } from 'ahooks';

export const useAppLoad = () => {
  const sendAppEvent = useSendAppEvent();
  useMount(() => {
    sendAppEvent({
      type: 'app-loaded',
      payload: {},
    });
  });
};
