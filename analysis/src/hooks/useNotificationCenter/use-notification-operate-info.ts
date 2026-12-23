import { useLocalForage } from '@vantage/core-hooks';

export interface MarkAsDeletedNotificationProps {
  deletedTime: string;
  ids: string[];
}

export const useNotificationOperateInfo = () => {
  const { setItem } = useLocalForage();
  const saveMarkAsDeletedNotifications = (
    payload: MarkAsDeletedNotificationProps
  ) => setItem('[LocalStorageKey] MarkAsDeletedNotification', payload);

  const createDeletePayload = (
    markAsDeletedNotifications: MarkAsDeletedNotificationProps['ids']
  ) => ({
    deletedTime: new Date().toISOString(),
    ids: markAsDeletedNotifications,
  });

  return {
    createDeletePayload,
    saveMarkAsDeletedNotifications,
  };
};
