import { SummaryInfoContext } from '@contexts/summary-info';
import { useNavigate } from '@hooks/useNavigate';
import { SubscribeType } from '@hooks/useSmartServices';
import { sendContract, unregisterEvent } from '@vantage/core-bridge';
import {
  useEvent,
  useLocalForageState,
  useWinRTNetwork,
} from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';

interface ContractResponseType {
  [key: string]: any;
  state: SmartLockStatus;
}

type SmartLockStatus =
  | 'Downloaded'
  | 'DownloadFailed'
  | 'Downloading'
  | 'ExceptionExit'
  | 'Installed'
  | 'InstallFailed'
  | 'Installing'
  | 'NotFinished'
  | 'RequestFormatIssue'
  | 'RequestParameterError'
  | 'ServiceActive'
  | 'ServiceInactive'
  | 'ServiceOnline'
  | 'UserCancelled'
  | 'WaitingService';

const getActivateStatus = async (): Promise<boolean> => {
  const res: ContractResponseType = await sendContract({
    command: 'Get-Status',
    contract: 'Vantage.SmartLock',
  });
  return ['ServiceActive', 'ServiceOnline'].includes(res.state);
};

export const useSmartLock = () => {
  const notificationEventName = 'LenovoSmartLock_NotificationEvent';
  const defaultLocalCache = {
    activated: false,
  };
  const [smartLockPartsCap, setSmartLockPartsCap] = useLocalForageState(
    '[LocalStorageKey] SmartLockPartsCap',
    null as SubscribeType
  );
  const [localCacheData, setLocalCacheData] = useLocalForageState(
    '[LocalStorageKey] SmartLockCard',
    defaultLocalCache
  );
  const [subscribed, setSubscribed] = useState<boolean | null>(
    smartLockPartsCap === 'Purchased'
  );
  const status = subscribed ? 'getStarted' : 'purchase';
  const [activated, setActivated] = useState<boolean>(
    localCacheData?.activated || defaultLocalCache.activated
  );
  const [isApiDone, setIsApiDone] = useState<boolean>(false);
  const { useSubscription } = useEvent(notificationEventName);
  const { summaryInfo } = useContext(SummaryInfoContext);
  const { t } = useTranslation();
  const { online } = useWinRTNetwork();
  const navigate = useNavigate();

  const onPrimaryClick = useMemoizedFn(() => {
    const purchaseCid = import.meta.env.PUBLIC_LENOVO_SMART_LOCK_PURCHASE_CID;
    const search = subscribed ? '?action=getStarted' : `?action=showBuyNow&cid=${purchaseCid}`;
    navigate('/support/smart-lock', {
      state: { search },
    });
  });

  const onSecondaryClick = useMemoizedFn(() => {
    navigate('/support/smart-lock');
  });

  const defaultPrimaryButton = {
    'aria-label': t(`a11y.smartLock.${status}`, {
      productName: 'Lenovo Smart Lock',
    }),
    'data-dd-action-name':
      t(`smartLock.${status}`, { lng: 'en' }) + ' on smart lock card',
    disabled: !online,
    id: `smartLock-${status}Button`,
    onClick: onPrimaryClick,
    title: t(`smartLock.${status}`),
    transProps: {
      i18nKey: `smartLock.${status}`,
    },
  };

  const defaultSecondaryButton = {
    'aria-label': t('a11y.smartProductName.learnMore', {
      productName: 'Lenovo Smart Lock',
    }),
    'data-dd-action-name':
      t('learnMoreSentenceCase', { lng: 'en' }) + ' on smart lock card',
    id: 'smartLock-learnMoreButton',
    onClick: onSecondaryClick,
    title: t('learnMoreSentenceCase'),
    transProps: {
      i18nKey: 'learnMoreSentenceCase',
    },
  };

  const getStatusLabels = useMemoizedFn(() => {
    if (activated && subscribed) {
      return [t('smartLock.purchased'), t('smartLock.activate')];
    } else if (!activated && subscribed) {
      return [t('smartLock.purchased')];
    } else {
      return [];
    }
  });

  const updateActivateStatus = useMemoizedFn(async () => {
    const activate = await getActivateStatus();
    setActivated(activate);
  });

  useSubscription((val) => {
    switch (val) {
      case 'ServiceActive':
      case 'ServiceOnline':
        setActivated(true);
        // Cancel notification after successful installation.
        unregisterEvent(notificationEventName);
        break;
      default:
        setActivated(false);
        break;
    }
  });

  useUpdateEffect(() => {
    setLocalCacheData({
      activated,
    });
  }, [activated]);

  useEffect(() => {
    if (summaryInfo.smartLockSubscribe) {
      setSmartLockPartsCap(summaryInfo.smartLockSubscribe);
      setSubscribed(summaryInfo.smartLockSubscribe === 'Purchased');
      if (summaryInfo.smartLockSubscribe === 'Purchased') {
        updateActivateStatus();
      } else {
        setActivated(false);
      }
      setIsApiDone(true);
    }
  }, [summaryInfo, subscribed]);

  useItemLoadStatus(
    'f',
    'SmartLockCard',
    {
      state: {
        active: activated,
        purchased: subscribed,
      },
    },
    isApiDone
  );

  return {
    activated,
    defaultPrimaryButton,
    defaultSecondaryButton,
    online,
    onPrimaryClick,
    onSecondaryClick,
    statusLabels: getStatusLabels(),
    subscribed: isNull(subscribed) ? false : subscribed,
  };
};
