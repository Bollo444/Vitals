import { NotificationContext } from '@contexts/notification';
import { useContext } from 'react';

export const useNotification = () => {
  const notification = useContext(NotificationContext);

  return notification as Omit<typeof notification, 'setImpl'>;
};
