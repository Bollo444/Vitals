import { NotificationContext } from '@contexts/notification';
import { AlertColor } from '@vantage/ampersand-ui';
import { useMount } from 'ahooks';
import { SyntheticEvent, useContext, useState } from 'react';

export interface NotificationProps {
  color: AlertColor;
  title: string;
  type: string;
}

export const useNotificationLayer = () => {
  const { setImpl } = useContext(NotificationContext);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notification, setNotification] = useState<NotificationProps | null>(
    null
  );
  const notify = (notification: NotificationProps) => {
    setNotificationOpen(true);
    setNotification(notification);
  };

  useMount(() => {
    setImpl({
      notify,
    });
  });

  const onNotificationClose = (
    _event: Event | SyntheticEvent,
    reason?: string
  ) => {
    if (reason === 'clickaway') {
      return;
    }
    setNotificationOpen(false);
  };

  const onTransitionExited = () => {
    setNotification(null);
  };

  return {
    notification,
    notificationOpen,
    onNotificationClose,
    onTransitionExited,
  };
};
