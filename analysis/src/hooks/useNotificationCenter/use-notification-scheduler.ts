import { GlobalContext } from '@contexts/global';
import { useLocalForage } from '@vantage/core-hooks';
import { useMount } from 'ahooks';
import { useContext } from 'react';

import {
  useRestartReminderChecker,
  useSmartLockNotificationChecker,
  useSmartPerformanceNotificationChecker,
  useWarrantyNotificationChecker,
} from './notifications-checker';
import { useNotificationCenterContracts } from './use-notification-center-contracts';

const InAppNotificationKey = '[LocalStorageKey] InAppNotification';

export const useNotificationScheduler = () => {
  const { addCMSNotification, addNotification } =
    useNotificationCenterContracts();

  const features = [
    useSmartLockNotificationChecker(),
    useWarrantyNotificationChecker(),
    useSmartPerformanceNotificationChecker(),
    useRestartReminderChecker(),
  ];
  const { getItem, setItem } = useLocalForage();
  const { hyp } = useContext(GlobalContext);
  const config = (hyp['InAppNotification'] ?? {}) as Record<
    string,
    {
      toastId: string;
    }
  >;

  useMount(async () => {
    features.forEach(async ({ checker, content, key, onFail, onSuccess }) => {
      const toastId = config[key]?.toastId;
      const currentCache = (getItem(InAppNotificationKey) ?? {}) as Record<
        string,
        {
          done: boolean;
        }
      >;

      if (toastId && (await checker())) {
        const success = content
          ? await addNotification({ id: toastId, ...content })
          : await addCMSNotification({ id: toastId });

        if (success) {
          setItem(InAppNotificationKey, {
            ...currentCache,
            [key]: {
              done: true,
            },
          });
          if (onSuccess) {
            onSuccess();
          }
        } else {
          if (onFail) {
            onFail();
          }
        }
      }
    });
  });
};
