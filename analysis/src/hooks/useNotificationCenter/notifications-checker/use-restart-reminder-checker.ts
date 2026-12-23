import { GlobalContext } from '@contexts/global';
import { useLocalForage } from '@vantage/core-hooks';
import dayjs from 'dayjs';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { NotificationFeatureChecker } from '.';

export const useRestartReminderChecker: () => NotificationFeatureChecker =
  () => {
    const { t } = useTranslation();
    const { getItem, setItem } = useLocalForage();
    const { hyp, info } = useContext(GlobalContext);

    return {
      checker: async (): Promise<boolean> => {
        const lastBootTime = info.os.lastBootTime;
        const settings = hyp['RestartReminderSettings']
          ? (hyp['RestartReminderSettings'] as {
              enabled: boolean;
              minDays: number;
              minOOBEDays: number;
            })
          : { enabled: false, minDays: 7, minOOBEDays: 90 };

        if (!settings.enabled || !lastBootTime) {
          return false;
        }

        const lastSendTime = getItem(
          '[LocalStorageKey] RestartReminderLastSendTime'
        ) as number;
        const delayTime = getItem(
          '[LocalStorageKey] DelayRestartReminderTime'
        ) as number;

        const sentAfterBooting = lastSendTime > lastBootTime.getTime();

        if (!sentAfterBooting) {
          return (
            dayjs().diff(dayjs(info.os.firstRunDate), 'day') >=
              settings.minOOBEDays &&
            dayjs().diff(dayjs(info.os.lastBootTime), 'day') >= settings.minDays
          );
        } else {
          return (
            delayTime > lastBootTime.getTime() &&
            dayjs().diff(dayjs(delayTime), 'day') >= settings.minDays
          );
        }
      },
      content: {
        actions: {
          body: null,
          buttons: [
            {
              name: t('notificationCenter.RestartReminder.primary'),
              param: 'lenovo-vantage3:restart-reminder',
              type: 'protocol',
            },
          ],
        },
        category: 'InappFeatureMessage',
        content: t('notificationCenter.RestartReminder.content'),
        initiative: 'Performance Boost',
        title: t('notificationCenter.RestartReminder.title'),
      },
      key: 'RestartReminder',
      onSuccess: () => {
        setItem(
          '[LocalStorageKey] RestartReminderLastSendTime',
          dayjs().valueOf()
        );
        setItem('[LocalStorageKey] DelayRestartReminderTime', null);
      },
    };
  };
