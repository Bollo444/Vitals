import { ActivateContext } from '@contexts/activate';
import { CheckInContext } from '@contexts/check-in';
import { GlobalContext } from '@contexts/global';
import { NotificationCenterContext } from '@contexts/notification-center';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useNavigate } from '@hooks/useNavigate';
import { useNonModal } from '@hooks/useNonModal';
import {
  useNotificationCenter,
  useNotificationCenterContracts,
} from '@hooks/useNotificationCenter';
import { ROUTER_MAP } from '@root/src/routes/config';
import { useEvent, useLocalForage } from '@vantage/core-hooks';
import { useCreation, useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import dayjs from 'dayjs';
import { lazy, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useDailyCheckInBase } from './daily-check-in';
import { useUDSMarket } from './use-uds-market';

const useNotificationBadge = () => {
  const {
    clearMarkedAsDeleteNotifications,
    handleClose: handleCloseNotificationCenter,
    open: notificationCenterOpen,
    openNonModal: openNotificationCenter,
  } = useNotificationCenter();

  const notificationCenterButtonRef = useRef<HTMLButtonElement>(null);

  const { getDisturbState, getNotifications, setDisturbState } =
    useNotificationCenterContracts();
  const [disturb, setDisturb] = useState<{
    available: boolean;
    state: boolean;
  }>({
    available: false,
    state: true,
  });
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const { useSubscription } = useEvent('NotificationCenter');
  const {
    deleteEvent,
    disturbStateEvent,
    newEvent,
    readCountEvent,
    updateDisturbStateEvent,
  } = useContext(NotificationCenterContext);

  useMount(() => {
    const state = Boolean(hyp['NotificationCenter']);
    setShowNotificationCenter(state);
    if (state) {
      clearMarkedAsDeleteNotifications();
      getUnreadNotificationCount();

      if (hyp['NotificationCenterDontDisturb']) {
        getDisturbState().then((state) => {
          setDisturb(state);
          disturbStateEvent.emit(state);
        });
      } else {
        setDisturbState(disturb.state);
      }
    }
  });

  useSubscription((val) => {
    try {
      const updateEvent: {
        Notifications: NotificationItem[];
        Type: string;
      } = JSON.parse(val);
      updateEvent.Notifications = updateEvent.Notifications.map((item) => ({
        ...item,
        type: (item.type ?? 1) as TextNotification['type'],
      }));
      if (updateEvent.Type === 'new') {
        newEvent.emit(updateEvent.Notifications);
      } else if (updateEvent.Type === 'outOfDate') {
        deleteEvent.emit(updateEvent.Notifications);
      }
      getUnreadNotificationCount();
    } catch {
      /* empty */
    }
  });

  readCountEvent.useSubscription(() => {
    getUnreadNotificationCount();
  });

  updateDisturbStateEvent.useSubscription((state) => {
    setDisturb(state);
  });

  useUpdateEffect(() => {
    setDisturbState(disturb.state);
  }, [disturb]);

  const { hyp } = useContext(GlobalContext);

  const getUnreadNotificationCount = useMemoizedFn(() => {
    getNotifications({ category: 'unread', type: 'count' }).then(
      (response: NotificationItem[] | number) => {
        setUnreadNotificationCount(
          typeof response === 'number' ? response : response.length
        );
      }
    );
  });

  const badgeContent = useMemo(() => {
    if (!disturb.state) {
      return null;
    }

    if (unreadNotificationCount > 99) {
      return '99+';
    }
    return unreadNotificationCount;
  }, [unreadNotificationCount, disturb]);

  return {
    badgeContent,
    handleCloseNotificationCenter,
    notificationCenterButtonRef,
    notificationCenterOpen,
    openNotificationCenter,
    showNotificationCenter,
    unreadNotificationCount,
  };
};

const useCheckInIndicator = () => {
  const anchor = useRef<HTMLButtonElement>(null);
  const { checkInState, setCheckState } = useContext(CheckInContext);
  const { eventEmitter: activateEmitter } = useContext(ActivateContext);

  const {
    calcCheckInState,
    config,
    configured,
    fetchCheckInState,
    isPurchased,
    saveCheckInState,
  } = useDailyCheckInBase();
  const { getItem, setItem } = useLocalForage();
  const { summaryInfo } = useContext(SummaryInfoContext);
  const [loading, setLoading] = useState(true);
  const {
    hadChecked,
    isCompleted,
    isRedeemExpired,
    isStreakBroken,
    reminderShouldReset,
  } = calcCheckInState(checkInState);
  const partsCapUnknown =
    getItem('[LocalStorageKey] SmartPerformancePartsCap') == null &&
    summaryInfo.smartPerformanceSubscribe == null;

  const isRollbackGracePeriod =
    configured &&
    !config.enabled &&
    !isPurchased &&
    hadChecked &&
    !isRedeemExpired &&
    !isStreakBroken;

  const enabled =
    !loading &&
    ROUTER_MAP['LenovoSmartPerformance'].disabled === false &&
    ((config.enabled &&
      !(config.paused && !hadChecked) &&
      !(isPurchased && !hadChecked)) ||
      isRollbackGracePeriod);

  const OpenedKey = '[LocalStorageKey] DailyCheckInOpened';
  const [opened, setOpened] = useState(
    dayjs().isSame(dayjs(getItem(OpenedKey) || 0), 'day')
  );
  const hasBadge =
    enabled &&
    !opened &&
    !(isCompleted && !isRedeemExpired) &&
    !isPurchased &&
    !config.paused;

  const { closeNonModal, open, openNonModal } = useNonModal('check-in');
  const pendingProtocolOpen = useRef(false);

  const handleOpen = useMemoizedFn(() => {
    closeNonModal();
    openNonModal();

    if (!opened) {
      setOpened(true);
      setItem(OpenedKey, dayjs().valueOf());
    }
  });

  activateEmitter.useSubscription(({ pathname }) => {
    if (pathname === '/daily-check-in') {
      if (enabled) {
        handleOpen();
      } else {
        pendingProtocolOpen.current = true;
      }
    }
  });

  useEffect(() => {
    if (pendingProtocolOpen.current && enabled) {
      pendingProtocolOpen.current = false;
      handleOpen();
    }
  }, [enabled, handleOpen]);

  useMount(() => {
    setLoading(true);
    fetchCheckInState().then((res) => {
      const {
        checkedDates = [],
        redeemedTime = 0,
        reminderEnabled = false,
        state = 'inProgress',
        usedTime = 0,
      } = res ?? {};

      setCheckState({
        checkedDates,
        redeemedTime,
        reminderEnabled,
        state,
        usedTime,
      });
      setLoading(false);
    });
  });

  useEffect(() => {
    if (loading || partsCapUnknown) return;
    if (!checkInState.reminderEnabled) return;
    if (!reminderShouldReset) return;

    const next = { ...checkInState, reminderEnabled: false };
    setCheckState(next);
    saveCheckInState(next);
  }, [
    checkInState,
    loading,
    reminderShouldReset,
    saveCheckInState,
    setCheckState,
    partsCapUnknown,
  ]);

  return {
    anchor,
    enabled,
    handleClose: closeNonModal,
    handleOpen,
    hasBadge,
    open,
  };
};

export const useFeatureMenu = () => {
  const { hyp } = useContext(GlobalContext);

  const tabbedNotificationCenter = hyp['TabbedNotificationCenter'];

  const { showUDSMarket, udsMarketUrl } = useUDSMarket();

  const navigate = useNavigate();

  const NotificationCenterComponent = useCreation(
    () =>
      lazy(() =>
        tabbedNotificationCenter
          ? import('@components/notification-center')
          : import('@components/notification-center-legacy')
      ),
    []
  );

  const handleSearchClick = useMemoizedFn(() => {
    navigate('/search');
  });

  const {
    badgeContent,
    handleCloseNotificationCenter,
    notificationCenterButtonRef,
    notificationCenterOpen,
    openNotificationCenter,
    showNotificationCenter,
    unreadNotificationCount,
  } = useNotificationBadge();

  const {
    enabled: checkInEnabled,
    handleClose: handleCheckInClose,
    handleOpen: handleCheckInOpen,
    hasBadge: checkInHasBadge,
    open: checkInOpen,
  } = useCheckInIndicator();

  return {
    badgeContent,
    checkInEnabled,
    checkInHasBadge,
    checkInOpen,
    handleCheckInClose,
    handleCheckInOpen,
    handleCloseNotificationCenter,
    handleSearchClick,
    notificationCenterButtonRef,
    NotificationCenterComponent,
    notificationCenterOpen,
    openNotificationCenter,
    showNotificationCenter,
    showUDSMarket,
    udsMarketUrl,
    unreadNotificationCount,
  };
};
