import { useSendAppEvent } from '@components/app-event';
import { useEventListener } from 'ahooks';

export const useAppState = () => {
  const sendAppEvent = useSendAppEvent();

  useEventListener('focus', () => {
    sendAppEvent({
      payload: {},
      type: 'app-focus',
    });
  });
  useEventListener('blur', () => {
    sendAppEvent({
      payload: {},
      type: 'app-blur',
    });
  });
};
