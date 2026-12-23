import { AppEventContext } from '@contexts/app-event';
import { useEventListener } from 'ahooks';
import { useContext } from 'react';
import { useSendAppEvent } from './use-send-app-event';

export interface AppEventOptions {
  event: AppEventType;
  id: string;
  [key: string]: unknown | undefined;
}

export interface useClickOptions {
  appEventOptions: AppEventOptions;
  useEventListenerOptions: Parameters<typeof useEventListener>[2];
}

export const useClick = ({
  appEventOptions,
  useEventListenerOptions,
}: useClickOptions) => {
  const context = useContext(AppEventContext);
  const send = useSendAppEvent();

  useEventListener(
    'click',
    () => {
      const { event, id, ...rest } = appEventOptions;
      send({
        type: event,
        payload: {
          n: id,
          parent: context.parent,
          ...rest,
        },
      });
    },
    useEventListenerOptions
  );
};
