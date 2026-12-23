import { GlobalContext } from '@contexts/global';
import {
  deleteNotifications as _deleteNotifications,
  enableNotificationState as _enableNotificationState,
  fetchNotificationState as _fetchNotificationState,
  getDisturbState as _getDisturbState,
  getNotifications as _getNotifications,
  readNotifications as _readNotifications,
  setDisturbState as _setDisturbState,
  invokeAction,
} from '@contracts/notification-center';
import {
  deleteNotifications as _deleteNotifications2,
  enableNotificationState as _enableNotificationState2,
  fetchNotificationState as _fetchNotificationState2,
  getDisturbState as _getDisturbState2,
  getNotifications as _getNotifications2,
  readNotifications as _readNotifications2,
  setDisturbState as _setDisturbState2,
  addCMSNotification,
  addNotification,
  getNotification,
} from '@contracts/notification-center-2';
import { deleteNotifications as _deleteNotifications3 } from '@contracts/notification-center-3';
import { calcDeviceFilter } from '@vantage/core-bridge';
import { useContext } from 'react';

import { MarkAsDeletedNotificationProps } from './use-notification-operate-info';

const isNotificationCenterV3 = await calcDeviceFilter(
  `{">": [{"InstalledAppVersion":"GenericMessagingAddin"}, "1.1.0.155"]}`
).catch(() => false);

const normalizeTimestamp = (timestamp: number | string) => {
  const value = Number(timestamp);

  return value.toString().length === 10 ? value * 1000 : value;
};

const normalizeNotification = <T extends { timestamp: number | string }>(
  item: T
) => ({
  ...item,
  timestamp: normalizeTimestamp(item.timestamp),
});

export const useNotificationCenterContracts = () => {
  const { hyp } = useContext(GlobalContext);

  const getNotifications = hyp['NotificationCenterV2']
    ? (args: Parameters<typeof _getNotifications2>[0]) => {
        return _getNotifications2(args).then((res) => {
          return args.type === 'count'
            ? res
            : (res.map((item) => ({
                ...normalizeNotification(item),
                type: 1,
              })) as NotificationItem[]);
        });
      }
    : (((args: Parameters<typeof _getNotifications>[0]) => {
        return _getNotifications(args).then((res) => {
          return args.type === 'count'
            ? res
            : (res.map((item) => ({
                ...normalizeNotification(item),
                type: 1,
              })) as NotificationItem[]);
        });
      }) as typeof _getNotifications);

  const readNotifications = hyp['NotificationCenterV2']
    ? _readNotifications2
    : _readNotifications;

  const deleteNotifications = hyp['NotificationCenterV2']
    ? (args: MarkAsDeletedNotificationProps) => {
        if (isNotificationCenterV3) {
          return _deleteNotifications3(args);
        }
        return _deleteNotifications2(args.ids);
      }
    : (args: MarkAsDeletedNotificationProps) => _deleteNotifications(args.ids);

  const getDisturbState = hyp['NotificationCenterV2']
    ? _getDisturbState2
    : _getDisturbState;

  const setDisturbState = hyp['NotificationCenterV2']
    ? _setDisturbState2
    : _setDisturbState;

  const fetchNotificationState = hyp['NotificationCenterV2']
    ? _fetchNotificationState2
    : _fetchNotificationState;

  const enableNotificationState = hyp['NotificationCenterV2']
    ? _enableNotificationState2
    : _enableNotificationState;

  return {
    addCMSNotification,
    addNotification,
    deleteNotifications,
    enableNotificationState,
    fetchNotificationState,
    getDisturbState,
    getNotification,
    getNotifications,
    invokeAction,
    readNotifications,
    setDisturbState,
  };
};
