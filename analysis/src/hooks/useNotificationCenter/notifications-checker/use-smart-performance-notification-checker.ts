import { GlobalContext } from '@contexts/global';
import { SummaryInfoContext } from '@contexts/summary-info';
import { OrderDataType } from '@hooks/useSummaryInfo';
import { useLocalForage } from '@vantage/core-hooks';
import { useLatest, useMemoizedFn } from 'ahooks';
import dayjs from 'dayjs';
import { isString } from 'es-toolkit/predicate';
import { useContext, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { NotificationFeatureChecker } from '.';

export const useSmartPerformanceNotificationChecker: () => NotificationFeatureChecker =
  () => {
    const { t } = useTranslation();

    const { getItem, setItem } = useLocalForage();
    const { hyp } = useContext(GlobalContext);
    const settings = hyp['SmartPerformanceReminderSettings']
      ? (hyp['SmartPerformanceReminderSettings'] as {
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

    const getFixTermOrder = (
      orderList: null | OrderDataType
    ): null | OrderDataType => {
      return orderList &&
        orderList.status?.toUpperCase() === 'COMPLETED' &&
        isString(orderList.orderType) &&
        orderList.orderType?.toUpperCase() !== 'SUBSCRIPTION'
        ? orderList
        : null;
    };

    const checker = useMemoizedFn(async () => {
      if (!settings.enabled) {
        return false;
      }
      await summaryInfoReady.current;
      const orders = summaryInfoRef.current?.smartPerformanceOrder;
      if (!orders) {
        return false;
      }

      const order = getFixTermOrder(orders);
      if (!order) {
        return false;
      }

      const lastRemindEndTime = getItem(
        '[LocalStorageKey] BuySmartPerformanceReminderEndTime'
      );

      if (order.expiredTime === lastRemindEndTime) {
        return false;
      }

      const { currentTime, dataType, expiredTime, nowTime } = order;

      const currentDate =
        dataType?.toUpperCase() === 'SUMMARY' ? nowTime : currentTime;
      const remainDays = dayjs(expiredTime).diff(dayjs(currentDate), 'day');

      return (
        remainDays > settings.minRemainDays &&
        remainDays < settings.maxRemainDays
      );
    });

    return {
      checker,
      content: {
        actions: {
          body: null,
          buttons: [
            {
              name: t('learnMoreSentenceCase'),
              param: 'lenovo-vantage3:buy-smart-performance',
              type: 'protocol',
            },
          ],
        },
        category: 'InappFeatureMessage',
        content: t('notificationCenter.buySmartPerformance.content'),
        initiative: 'Smart Performance',
        title: t('notificationCenter.buySmartPerformance.title'),
      },
      key: 'BuySmartPerformance',
      onSuccess: () => {
        const order = getFixTermOrder(
          summaryInfoRef.current?.smartPerformanceOrder as null | OrderDataType
        );
        if (order) {
          setItem(
            '[LocalStorageKey] BuySmartPerformanceReminderEndTime',
            order.expiredTime
          );
        }
      },
    };
  };
