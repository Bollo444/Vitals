import { sendContract } from '@vantage/core-bridge';
import { noop } from 'es-toolkit/function';
import { lowerFirst } from 'es-toolkit/string';

const wrapPayload = (payload: unknown) => {
  return {
    data: payload,
    version: '2',
  };
};

export const getNotifications: <T extends GetNotificationConfig>(
  config: T
) => Promise<T['type'] extends 'count' ? number : NotificationItem[]> = (
  config
) => {
  return sendContract({
    command: 'Get-NotificationsEx',
    contract: 'NotificationCenter',
    payload: wrapPayload(config),
  });
};

export const readNotifications: (notificationIds: string[]) => Promise<void> = (
  notificationIds
) => {
  return sendContract({
    command: 'Read-NotificationsEx',
    contract: 'NotificationCenter',
    payload: wrapPayload(notificationIds),
  }).then(noop, noop);
};

export const deleteNotifications: (
  notificationIds: string[]
) => Promise<void> = (notificationIds) => {
  return sendContract({
    command: 'Delete-NotificationsEx',
    contract: 'NotificationCenter',
    payload: wrapPayload(notificationIds),
  }).then(noop, noop);
};

export const getDisturbState: () => Promise<{
  available: boolean;
  state: boolean;
}> = () => {
  return sendContract({
    command: 'Get-StateEx',
    contract: 'NotificationCenter',
    payload: wrapPayload({}),
  })
    .then((response: { payload: string }) => ({
      available: true,
      state: response.payload === 'True',
    }))
    .catch(() => ({ available: false, state: true }));
};

export const setDisturbState: (val: boolean) => Promise<void> = (val) =>
  sendContract({
    command: 'Set-StateEx',
    contract: 'NotificationCenter',
    payload: wrapPayload(val),
  }).then(noop, noop);

export const fetchNotificationState: () => Promise<NotificationSystemState> =
  () =>
    sendContract({
      command: 'Get-SystemStateEx',
      contract: 'NotificationCenter',
      payload: wrapPayload({}),
    })
      .then(
        (response: { payload: string }) =>
          lowerFirst(response.payload) as NotificationSystemState
      )
      .catch(() => '');

export const enableNotificationState: () => Promise<boolean> = () =>
  sendContract({
    command: 'Enable-SystemStateEx',
    contract: 'NotificationCenter',
    payload: wrapPayload({}),
  }).catch(() => false);

export const addCMSNotification: (params: {
  id: string;
}) => Promise<boolean> = (params) => {
  return sendContract({
    command: 'Add-CMSNotification',
    contract: 'NotificationCenter',
    payload: wrapPayload(params),
  })
    .then(() => true)
    .catch(() => false);
};

export const addNotification: (params: {
  actions?: {
    body: NotificationAction | null;
    buttons: NotificationAction[] | null;
  };
  category: string;
  content: string;
  id: string;
  initiative: string;
  title: string;
}) => Promise<boolean> = (params) => {
  return sendContract({
    command: 'Add-Notification',
    contract: 'NotificationCenter',
    payload: params,
  })
    .then(() => true)
    .catch(() => false);
};

export const getNotification: (params: {
  id: string;
}) => Promise<NotificationItem> = (params) =>
  sendContract({
    command: 'Get-SingleNotification',
    contract: 'NotificationCenter',
    payload: wrapPayload(params),
  });
