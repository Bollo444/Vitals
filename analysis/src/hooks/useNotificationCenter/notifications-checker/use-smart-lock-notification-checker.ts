import { GlobalContext } from '@contexts/global';
import { ROUTER_MAP } from '@root/src/routes/config';
import { useLocalForage } from '@vantage/core-hooks';
import dayjs from 'dayjs';
import { useContext } from 'react';

import { NotificationFeatureChecker } from '.';
import { useNotificationCenterContracts } from '../use-notification-center-contracts';

export const useSmartLockNotificationChecker: () => NotificationFeatureChecker =
  () => {
    const { info } = useContext(GlobalContext);
    const { getItem } = useLocalForage();
    const cache = getItem('[LocalStorageKey] InAppNotification');
    const hasMessageSent = cache?.SmartLock ? cache.SmartLock.done : false;
    const { getNotification } = useNotificationCenterContracts();
    const { hyp } = useContext(GlobalContext);
    const settings = hyp['SmartLockReminderSettings']
      ? (hyp['SmartLockReminderSettings'] as {
          enabled: boolean;
          minOOBEDays: number;
        })
      : { enabled: true, minOOBEDays: 38 };

    const inAppNotificationConfig = (hyp['InAppNotification'] ?? {
      SmartLock: { toastId: '' },
    }) as Record<
      string,
      {
        toastId: string;
      }
    >;

    return {
      checker: async () => {
        const toastId = inAppNotificationConfig.SmartLock.toastId;
        const existsInNotificationCenter =
          (await getNotification({
            id: toastId,
          }).catch(() => ({}))) !== null;

        return (
          !existsInNotificationCenter &&
          !hasMessageSent &&
          ROUTER_MAP['LenovoSmartLock'].disabled === false &&
          settings.enabled &&
          dayjs().diff(dayjs(info.os.firstRunDate), 'day') >=
            settings.minOOBEDays &&
          window.localStorage.getItem('[LocalStorageKey] SmartLockHadRun') !==
            'true'
        );
      },
      key: 'SmartLock',
    };
  };
