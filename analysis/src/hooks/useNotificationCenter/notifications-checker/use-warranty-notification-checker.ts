import { GlobalContext } from '@contexts/global';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useLocalForage } from '@vantage/core-hooks';
import { useLatest, useMemoizedFn } from 'ahooks';
import dayjs from 'dayjs';
import { useContext, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { NotificationFeatureChecker } from '.';

export const useWarrantyNotificationChecker: () => NotificationFeatureChecker =
  () => {
    const { t } = useTranslation();
    const { getItem, setItem } = useLocalForage();
    const { hyp, info } = useContext(GlobalContext);
    const settings = hyp['WarrantyReminderSettings']
      ? (hyp['WarrantyReminderSettings'] as {
          enabled: boolean;
          maxRemainDays: number;
          minRemainDays: number;
        })
      : { enabled: false, maxRemainDays: 90, minRemainDays: 45 };

    const { requesting, summaryInfo } = useContext(SummaryInfoContext);
    const summaryInfoRef = useLatest(summaryInfo);
    const resolveSummaryInfoReady = useRef<(() => void) | null>(null);
    const summaryInfoReady = useRef<Promise<void>>();
    if (!summaryInfoReady.current) {
      summaryInfoReady.current = new Promise<void>((resolve) => {
        resolveSummaryInfoReady.current = resolve;
      });
    }

    useEffect(() => {
      if (!requesting && resolveSummaryInfoReady.current) {
        resolveSummaryInfoReady.current();
      }
    }, [requesting]);

    const checker = useMemoizedFn(async () => {
      await summaryInfoReady.current;
      if (
        !settings.enabled ||
        !summaryInfoRef.current ||
        info.hw.isCDDevice ||
        Boolean(hyp['DisableWarrantyFeature'])
      ) {
        return false;
      }
      const lastRemindEndTime = getItem(
        '[LocalStorageKey] WarrantyUpgradeReminderEndTime'
      );
      const { warrantyData } = summaryInfoRef.current;

      if (
        warrantyData &&
        warrantyData.warrantyStatusV2?.toLowerCase() === 'in warranty' &&
        warrantyData.endDate !== lastRemindEndTime
      ) {
        const startDay = dayjs(warrantyData.systemDate);
        const endDay = dayjs(warrantyData.endDate);
        const remainDays = endDay.diff(startDay, 'day');
        return (
          remainDays > settings.minRemainDays &&
          remainDays < settings.maxRemainDays
        );
      } else {
        return false;
      }
    });

    return {
      checker,
      content: {
        actions: {
          body: null,
          buttons: [
            {
              name: t('learnMoreSentenceCase'),
              param: 'lenovo-vantage3:warranty-upgrade',
              type: 'protocol',
            },
          ],
        },
        category: 'InappFeatureMessage',
        content: t('notificationCenter.WarrantyUpgrade.content'),
        initiative: 'Warranty',
        title: t('notificationCenter.WarrantyUpgrade.title'),
      },
      key: 'WarrantyUpgrade',
      onSuccess: () => {
        if (summaryInfoRef.current && summaryInfoRef.current.warrantyData) {
          setItem(
            '[LocalStorageKey] WarrantyUpgradeReminderEndTime',
            summaryInfoRef.current.warrantyData.endDate
          );
        }
      },
    };
  };
