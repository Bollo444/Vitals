import { SummaryInfoContext } from '@contexts/summary-info';
import { useNavigate } from '@hooks/useNavigate';
import { SubscribeType } from '@hooks/useSmartServices';
import { useLocalForageState, useWinRTNetwork } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';

export const useSmartPerformance = () => {
  const [smartPerformancePartsCap, setSmartPerformancePartsCap] =
    useLocalForageState(
      '[LocalStorageKey] SmartPerformancePartsCap',
      null as SubscribeType
    );
  const [subscribed, setSubscribed] = useState<boolean | null>(
    smartPerformancePartsCap === 'Purchased'
  );
  const [isApiDone, setIsApiDone] = useState<boolean>(false);
  const { summaryInfo } = useContext(SummaryInfoContext);
  const { t } = useTranslation();
  const { online } = useWinRTNetwork();
  const navigate = useNavigate();

  const getStatusLabels = useMemoizedFn(() => {
    if (subscribed) {
      return [t('smartPerformance.purchased')];
    } else {
      return [];
    }
  });

  const onPrimaryClick = () => {
    navigate('/support/smart-performance', {
      state: { search: '?action=start' },
    });
  };

  const onSecondaryClick = () => {
    navigate('/support/smart-performance');
  };

  useEffect(() => {
    if (summaryInfo.smartPerformanceSubscribe) {
      setSmartPerformancePartsCap(summaryInfo.smartPerformanceSubscribe);
      setSubscribed(summaryInfo.smartPerformanceSubscribe === 'Purchased');
      setIsApiDone(true);
    }
  }, [summaryInfo]);

  useItemLoadStatus(
    'f',
    'SmartPerformanceCard',
    {
      subscribed,
    },
    isApiDone
  );

  return {
    online,
    onPrimaryClick,
    onSecondaryClick,
    statusLabels: getStatusLabels(),
    subscribed: isNull(subscribed) ? false : subscribed,
  };
};
