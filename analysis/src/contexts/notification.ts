import { NotificationProps } from '@components/overlay/notification/use-notification';
import { Noop } from '@vantage/core-components';
import { createContext } from 'react';

interface Notification {
  notify: (_notification: NotificationProps) => void;
  setImpl: (impl: {
    notify: (notification: NotificationProps) => void;
  }) => void;
}
const notification: Notification = {
  notify: Noop as unknown as Notification['notify'],
  setImpl: (impl) => {
    notification.notify = impl.notify;
  },
};

export const NotificationContext = createContext(notification);
