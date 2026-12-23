import {
  useItemLoadStatus,
  useSendAppEvent,
} from '@components/app-event/use-send-app-event';
import { CheckInContext, CheckInState } from '@contexts/check-in';
import { GlobalContext } from '@contexts/global';
import { SubscribeType } from '@contexts/summary-info';
import { useNavigate } from '@hooks/useNavigate';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import CheckIcon from '@mui/icons-material/Check';
import { ButtonBaseActions } from '@vantage/ampersand-ui';
import { OverridableComponent } from '@vantage/ampersand-ui/OverridableComponent';
import { SvgIconTypeMap } from '@vantage/ampersand-ui/SvgIcon';
import { safeJsonParse, sendAddinSettingContract } from '@vantage/core-bridge';
import { useLocalForage } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import dayjs from 'dayjs';
import { last, range } from 'es-toolkit/compat';
import { isNil } from 'es-toolkit/compat';
import { noop } from 'es-toolkit/function';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const useDailyCheckInBase = () => {
  const { hyp } = useContext(GlobalContext);
  const { getItem } = useLocalForage();
  const subscription = getItem(
    '[LocalStorageKey] SmartPerformancePartsCap'
  ) as SubscribeType;
  const isPurchased = subscription === 'Purchased' || subscription === null;
  const configured = !isNil(hyp['SmartPerformanceCheckIn']);
  const config = (hyp['SmartPerformanceCheckIn'] as {
    challengeDays: number;
    enabled: boolean;
    paused: boolean;
    redeemExpiredDays: number;
  }) ?? {
    challengeDays: 7,
    enabled: false,
    paused: false,
    redeemExpiredDays: 30,
  };
  const enableCheckInReminder = hyp['EnableCheckInReminder'] === true;
  const { challengeDays, paused, redeemExpiredDays } = config;

  const calcStreakDays = (checkedDates: number[]) => {
    let streak = 0;
    const today = dayjs().startOf('day');

    for (let i = checkedDates.length - 1; i >= 0; i--) {
      const current = dayjs(checkedDates[i]).startOf('day');

      if (i === checkedDates.length - 1) {
        streak = 1;
        continue;
      } else {
        const prev = dayjs(checkedDates[i + 1]).startOf('day');
        const diff = prev.diff(current, 'day');

        if (diff === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    const isLastCheckInOverdue =
      streak === 0 ||
      today.diff(dayjs(last(checkedDates)).startOf('day'), 'day') > 1;

    return [streak, isLastCheckInOverdue] as [number, boolean];
  };

  const calcCheckInState = ({ checkedDates, redeemedTime }: CheckInState) => {
    const [streakDays, isLastCheckInOverdue] = calcStreakDays(checkedDates);
    const lastCheckedTime = last(checkedDates) ?? 0;
    const now = dayjs();
    const lastDate = dayjs(lastCheckedTime);

    const redeemedDate = dayjs(redeemedTime);

    const isTodayChecked = now.isSame(lastDate, 'day');
    const isCompleted = streakDays >= challengeDays;
    const expiredDate = isCompleted
      ? lastDate!.add(redeemExpiredDays, 'day')
      : null;
    const isRedeemed = redeemedTime > 0;
    const isStreakBroken =
      !isCompleted && streakDays > 0 && isLastCheckInOverdue;
    const isRedeemExpired =
      isCompleted && !isRedeemed && now.valueOf() > expiredDate!.valueOf();

    const hadChecked = checkedDates.length > 0;
    const isPausedCanCheckIn = paused
      ? !isStreakBroken && !isRedeemExpired
      : true;
    const isWaitingRedeem = isCompleted && !isRedeemed && !isRedeemExpired;
    const reminderShouldReset =
      isPurchased || isRedeemed || !isPausedCanCheckIn;
    const reminderUnavailable = reminderShouldReset || isWaitingRedeem;

    return {
      expiredDate,
      hadChecked,
      isCompleted,
      isPausedCanCheckIn,
      isRedeemed,
      isRedeemExpired,
      isStreakBroken,
      isTodayChecked,
      lastCheckedTime,
      redeemedDate,
      reminderShouldReset,
      reminderUnavailable,
      streakDays,
    };
  };

  const checkInSettingContext = {
    Component: 'VantageCheckInFeature',
    Key: 'SmartPerformance',
    UserName: 'VantageWebApp',
  };

  const saveCheckInState = useMemoizedFn((value: CheckInState) =>
    sendAddinSettingContract('WriteSetting', {
      ...checkInSettingContext,
      Value: JSON.stringify(value),
    })
  );

  const fetchCheckInState = () =>
    sendAddinSettingContract('ReadSetting', checkInSettingContext).then(
      (result) => {
        const parsed = safeJsonParse(
          result?.Value as unknown as string,
          null
        ) as CheckInState | null;
        if (!parsed) return null;
        return {
          ...parsed,
          reminderEnabled: parsed.reminderEnabled ?? false,
        };
      }
    );

  return {
    calcCheckInState,
    config,
    configured,
    enableCheckInReminder,
    fetchCheckInState,
    isPurchased,
    saveCheckInState,
  };
};

export const useDailyCheckIn = ({
  onClose,
  open,
}: {
  onClose: () => void;
  open: boolean;
}) => {
  const { t } = useTranslation();
  const closeButtonRef = useRef<ButtonBaseActions>(null);

  const formatCheckInTime = (value: number) => {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  const [redeemResult, setRedeemResult] = useState({
    success: true,
  });
  const [loading, setLoading] = useState(false);
  const {
    calcCheckInState,
    config,
    enableCheckInReminder,
    isPurchased,
    saveCheckInState,
  } = useDailyCheckInBase();
  const { challengeDays, paused, redeemExpiredDays } = config;
  const { checkInState, setCheckState } = useContext(CheckInContext);

  const reminderEnabled = checkInState.reminderEnabled;

  const onReminderChange = useMemoizedFn(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const enabled = event.target.checked;
      const next = {
        ...checkInState,
        reminderEnabled: enabled,
      };
      await saveCheckInState(next);
      setCheckState(next);
    }
  );

  const {
    expiredDate,
    isCompleted,
    isPausedCanCheckIn,
    isRedeemed,
    isRedeemExpired,
    isStreakBroken,
    isTodayChecked,
    redeemedDate,
    reminderUnavailable,
    streakDays,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  } = useMemo(() => calcCheckInState(checkInState), [checkInState, open]);

  const showCheckedResult = !(isPurchased && isCompleted);

  const displayCheckedDays = useMemo(() => {
    if (isPurchased) return isCompleted ? 7 : 0;
    if (isStreakBroken || isRedeemExpired) return 0;
    if (isCompleted) return 7;
    return streakDays;
  }, [isPurchased, isStreakBroken, isRedeemExpired, isCompleted, streakDays]);

  const challengeSteps = useMemo(
    () =>
      range(1, challengeDays + 1).map((step) => ({
        check: displayCheckedDays >= step,
        step,
      })),
    [challengeDays, displayCheckedDays]
  );

  const alertProps: null | {
    desc: string;
    title: string;
    type: 'error' | 'info' | 'success' | 'warning';
  } = useMemo(() => {
    if (isPurchased) {
      return isCompleted
        ? {
            desc: t('checkIn.rewardCompletedUnavailableDesc'),
            title: t('checkIn.rewardCompletedUnavailable'),
            type: 'success',
          }
        : {
            desc: t('checkIn.rewardUnavailableDesc'),
            title: t('checkIn.rewardUnavailable'),
            type: 'info',
          };
    }
    if (!isCompleted && isStreakBroken)
      return {
        desc: t('checkIn.streakLostDesc', {
          count: challengeDays,
        }),
        title: t('checkIn.streakLost'),
        type: 'warning',
      };
    if (isCompleted) {
      if (isRedeemed) {
        return {
          desc: t('checkIn.challengeCompletedDesc'),
          title: t('checkIn.challengeCompleted'),
          type: 'success',
        };
      } else if (!redeemResult.success) {
        return {
          desc: t('checkIn.redeemFailedDesc'),
          title: t('checkIn.redeemFailed'),
          type: 'error',
        };
      } else if (isRedeemExpired) {
        return {
          desc: t('checkIn.redemptionExpiredDesc'),
          title: t('checkIn.redemptionExpired'),
          type: 'warning',
        };
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    redeemResult,
    isPurchased,
    isCompleted,
    isStreakBroken,
    challengeDays,
    isRedeemed,
    isRedeemExpired,
  ]);

  const checkInTips: {
    desc: string;
    time: string;
  } = useMemo(() => {
    const defaultDesc = {
      desc: t('checkIn.dailyDesc', { count: challengeDays }),
      time: '',
    };
    if (isPurchased) return defaultDesc;
    if (isCompleted) {
      if (isRedeemExpired) {
        return defaultDesc;
      } else {
        return isRedeemed
          ? {
              desc: t('checkIn.redeemedOn'),
              time: formatCheckInTime(redeemedDate.valueOf()),
            }
          : {
              desc: t('checkIn.redeemUntil'),
              time: formatCheckInTime(expiredDate!.valueOf()),
            };
      }
    } else {
      return defaultDesc;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPurchased, isCompleted, isRedeemExpired, isRedeemed, redeemedDate]);

  const sendAppEvent = useSendAppEvent();

  const onCheckIn = async () => {
    setLoading(true);
    const result = {
      ...checkInState,
      checkedDates: checkInState.checkedDates.concat([dayjs().valueOf()]),
    };
    saveCheckInState(result).then(() => {
      setLoading(false);
      setCheckState(result);

      sendAppEvent({
        payload: {
          n: 'dailyCheckIn-checkInButton',
          parent: 'appBar',
          v: displayCheckedDays + 1,
        },
        type: 'feature-click',
      });
    });
  };

  const navigate = useNavigate();

  const onRedeem = useMemoizedFn(async () => {
    setRedeemResult({
      success: false,
    });
    setLoading(true);

    navigate('/support/smart-performance', {
      state: { search: '?dailyCheckIn=redeem' },
    });

    let redeemListener: null | symbol = null;

    const messagePromise = new Promise<boolean>((resolve) => {
      redeemListener = container.addReceiver((appMessage: AppMessage) => {
        if (
          appMessage.messageType === '[SmartPerformance] DailyCheckInRedeemed'
        ) {
          resolve(true);
        }
      });
    });

    const apiTimeout = 30_000;
    const timeoutPromise = new Promise<boolean>((resolve) => {
      setTimeout(() => {
        resolve(false);
      }, apiTimeout);
    });

    try {
      const success = await Promise.race([messagePromise, timeoutPromise]);
      const event = {
        payload: {
          n: 'dailyCheckIn-redeemButton',
          parent: 'appBar',
          v: 'success',
        },
        type: 'feature-click' as AppEventType,
      };
      if (success) {
        const result = {
          ...checkInState,
          redeemedTime: dayjs().valueOf(),
          state: 'redeemed',
        } satisfies CheckInState;
        setCheckState(result);
        setRedeemResult({
          success: true,
        });
        sendAppEvent(event);
        onClose();
      } else {
        setRedeemResult({
          success: false,
        });
        sendAppEvent({
          ...event,
          payload: {
            ...event.payload,
            v: 'failure',
          },
        });
      }
    } finally {
      if (redeemListener) {
        container.removeReceiver(redeemListener);
      }
      setLoading(false);
    }
  });

  let buttonProps: {
    children?: string;
    'data-dd-action-name'?: string;
    disabled: boolean;
    i18nKey?: string;
    id: string;
    loading?: boolean;
    onClick: () => void;
    startIcon?: OverridableComponent<SvgIconTypeMap>;
  };
  if (isPurchased) {
    buttonProps = {
      disabled: true,
      i18nKey: 'checkIn.button.checkIn',
      id: 'dailyCheckIn-purchasedButton',
      onClick: noop,
      startIcon: isCompleted ? CheckIcon : undefined,
    };
  } else if (isCompleted) {
    if (isRedeemed) {
      buttonProps = {
        disabled: true,
        i18nKey: 'checkIn.button.redeemed',
        id: 'dailyCheckIn-redeemedButton',
        onClick: noop,
        startIcon: CheckIcon,
      };
    } else if (isRedeemExpired) {
      buttonProps = {
        disabled: !isPausedCanCheckIn,
        i18nKey: 'checkIn.button.checkIn',
        id: 'dailyCheckIn-checkInButton',
        onClick: onCheckIn,
      };
    } else {
      buttonProps = {
        disabled: false,
        i18nKey: 'checkIn.button.redeem',
        id: 'dailyCheckIn-redeemButton',
        onClick: onRedeem,
      };
    }
  } else if (isStreakBroken) {
    buttonProps = {
      disabled: paused,
      i18nKey: 'checkIn.button.checkIn',
      id: 'dailyCheckIn-checkInButton',
      onClick: onCheckIn,
    };
  } else if (isTodayChecked) {
    buttonProps = {
      disabled: true,
      i18nKey: 'checkIn.button.checked',
      id: 'dailyCheckIn-checkedButton',
      onClick: noop,
      startIcon: CheckIcon,
    };
  } else {
    buttonProps = {
      disabled: false,
      i18nKey: 'checkIn.button.checkIn',
      id: 'dailyCheckIn-checkInButton',
      onClick: onCheckIn,
    };
  }

  buttonProps.children = t(buttonProps.i18nKey!);
  buttonProps['data-dd-action-name'] = t(buttonProps.i18nKey!, { lng: 'en' });
  buttonProps.disabled = buttonProps.disabled || loading;
  buttonProps.loading = loading;
  buttonProps.i18nKey = undefined;

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focusVisible();
    }
  }, [open]);

  useItemLoadStatus('f', 'DailyCheckInPanel', {}, open);

  const showEventEndedAlert =
    config.paused &&
    (isPurchased || isRedeemed || isRedeemExpired || isStreakBroken);

  return {
    alertProps,
    buttonProps,
    challengeDays,
    challengeSteps,
    checkInTips,
    closeButtonRef,
    displayCheckedDays,
    loading,
    onReminderChange,
    redeemExpiredDays,
    reminderEnabled,
    showCheckedResult,
    showEventEndedAlert,
    showReminderSwitch: enableCheckInReminder && !reminderUnavailable,
  };
};
