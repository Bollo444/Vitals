import { StorageKey } from '@hooks/useLocalForage/state-key';
import { useNonModal } from '@hooks/useNonModal';
import { StorageContext } from '@vantage/core-hooks';
import { useEventEmitter, useMemoizedFn } from 'ahooks';
import { useContext } from 'react';

import { useNotificationCenterContracts } from './use-notification-center-contracts';
import {
  MarkAsDeletedNotificationProps,
  useNotificationOperateInfo,
} from './use-notification-operate-info';

export const useNotificationCenterEvents = () => {
  const newEvent = useEventEmitter<NotificationItem[]>();
  const deleteEvent = useEventEmitter<NotificationItem[]>();
  const readCountEvent = useEventEmitter<number>();
  const disturbStateEvent = useEventEmitter<{
    available: boolean;
    state: boolean;
  }>();
  const updateDisturbStateEvent = useEventEmitter<{
    available: boolean;
    state: boolean;
  }>();
  return {
    deleteEvent,
    disturbStateEvent,
    newEvent,
    readCountEvent,
    updateDisturbStateEvent,
  };
};

export const useNotificationCenter = () => {
  const { deleteNotifications } = useNotificationCenterContracts();
  const { items } = useContext(StorageContext);
  const { saveMarkAsDeletedNotifications } = useNotificationOperateInfo();
  const { closeNonModal, open, openNonModal } = useNonModal(
    'notification-center'
  );

  const clearMarkedAsDeleteNotifications = useMemoizedFn(async () => {
    const storedMarkAsDeletedNotifications = items.get(
      '[LocalStorageKey] MarkAsDeletedNotification' as StorageKey
    ) as
      | MarkAsDeletedNotificationProps
      | MarkAsDeletedNotificationProps['ids']
      | undefined;
    if (storedMarkAsDeletedNotifications) {
      const markAsDeletedNotifications = Array.isArray(
        storedMarkAsDeletedNotifications
      )
        ? {
            deletedTime: new Date().toISOString(),
            ids: storedMarkAsDeletedNotifications,
          }
        : storedMarkAsDeletedNotifications;

      if (markAsDeletedNotifications.ids.length > 0) {
        await deleteNotifications(markAsDeletedNotifications);
        saveMarkAsDeletedNotifications({
          deletedTime: '',
          ids: [],
        });
        return true;
      }
    }
    return false;
  });

  const handleClose = useMemoizedFn(() => {
    clearMarkedAsDeleteNotifications();
    closeNonModal();
  });

  return {
    clearMarkedAsDeleteNotifications,
    handleClose,
    open,
    openNonModal,
  };
};

export { useHandleNotificationProtocol } from './use-handle-notification-protocol';
export { useNotificationCenterContracts } from './use-notification-center-contracts';
export { useNotificationScheduler } from './use-notification-scheduler';
