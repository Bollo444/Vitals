import { MarkAsDeletedNotificationProps } from '@hooks/useNotificationCenter/use-notification-operate-info';
import { sendContract } from '@vantage/core-bridge';
import { noop } from 'es-toolkit/function';

export const deleteNotifications: (
  notifications: MarkAsDeletedNotificationProps
) => Promise<void> = (notifications) => {
  const payload = notifications.ids.map((id) => ({
    deletedTime: notifications.deletedTime,
    messageId: id,
  }));
  return sendContract({
    command: 'Delete-NotificationsEx',
    contract: 'NotificationCenter',
    payload: {
      data: payload,
      version: '3',
    },
  }).then(noop, noop);
};
