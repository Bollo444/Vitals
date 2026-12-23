import { sendContract } from '@vantage/core-bridge';
import { noop } from 'es-toolkit/function';
import { lowerFirst } from 'es-toolkit/string';

export const getNotifications: <T extends GetNotificationConfig>(
  config: T
) => Promise<T['type'] extends 'count' ? number : NotificationItem[]> = (
  config
) => {
  return sendContract({
    command: 'Get-Notifications',
    contract: 'NotificationCenter',
    payload: config,
  });
};

export const readNotifications: (notificationIds: string[]) => Promise<void> = (
  notificationIds
) => {
  return sendContract({
    command: 'Read-Notifications',
    contract: 'NotificationCenter',
    payload: notificationIds,
  }).then(noop, noop);
};

export const deleteNotifications: (
  notificationIds: string[]
) => Promise<void> = (notificationIds) => {
  return sendContract({
    command: 'Delete-Notifications',
    contract: 'NotificationCenter',
    payload: notificationIds,
  }).then(noop, noop);
};

export const invokeAction: (
  param: string
) => Promise<NotificationActionResponse> = (param) => {
  return sendContract({
    command: 'Forward-MessageInvocation',
    contract: 'SystemManagement.Messaging',
    payload: {
      arguments: param,
    },
  });
};

export const getDisturbState: () => Promise<{
  available: boolean;
  state: boolean;
}> = () => {
  return sendContract({
    command: 'Get-State',
    contract: 'NotificationCenter',
  })
    .then((response: { payload: string }) => ({
      available: true,
      state: response.payload === 'True',
    }))
    .catch(() => ({ available: false, state: true }));
};

export const setDisturbState: (val: boolean) => Promise<void> = (val) =>
  sendContract({
    command: 'Set-State',
    contract: 'NotificationCenter',
    payload: val,
  }).then(noop, noop);

export const fetchNotificationState: () => Promise<NotificationSystemState> =
  () =>
    sendContract({
      command: 'Get-SystemState',
      contract: 'NotificationCenter',
    })
      .then(
        (response: { payload: string }) =>
          lowerFirst(response.payload) as NotificationSystemState
      )
      .catch(() => '');

export const enableNotificationState: () => Promise<boolean> = () =>
  sendContract({
    command: 'Enable-SystemState',
    contract: 'NotificationCenter',
  }).catch(() => false);
