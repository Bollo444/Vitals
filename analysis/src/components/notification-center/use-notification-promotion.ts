import { useSendAppEvent } from '@components/app-event';
import { AppEventContext } from '@contexts/app-event';
import { GlobalContext } from '@contexts/global';
import { useDialog } from '@hooks/useDialog';
import { useNotification } from '@hooks/useNotification';
import { useNotificationCenterContracts } from '@hooks/useNotificationCenter';
import { StorageContext } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

export interface NotificationCheckState {
  checkTimes: CheckTimes;
  lastCheckTime: number;
}

type CheckTimes = 'first' | 'more' | 'second' | 'third';

export const useCheckNotificationState = () => {
  const { fetchNotificationState } = useNotificationCenterContracts();
  const { items } = useContext(StorageContext);
  const { hyp } = useContext(GlobalContext);

  const checkState = items.get(
    '[LocalStorageKey] NotificationCheckState'
  ) as NotificationCheckState;

  const checkTimesToNext = new Map<CheckTimes, CheckTimes>([
    ['first', 'second'],
    ['more', 'more'],
    ['second', 'third'],
    ['third', 'more'],
  ]);

  const checkInterval = new Map<CheckTimes, number>([
    ['first', 0],
    ['more', 180],
    ['second', 30],
    ['third', 90],
  ]);

  const show: () => Promise<boolean> = useMemoizedFn(async () => {
    if (hyp['DisableNotificationPromotion']) return false;

    const current = Date.now();
    let lastCheckTime = current;
    let checkTimes: CheckTimes = 'first';

    if (checkState) {
      lastCheckTime = checkState.lastCheckTime;
      checkTimes = checkState.checkTimes;
    }

    const days = checkInterval.get(checkTimes);
    if (
      days !== undefined &&
      current - lastCheckTime < days * 24 * 60 * 60 * 1000
    )
      return false;

    const state: NotificationSystemState = await fetchNotificationState();

    return ['disabledForApplication', 'disabledForUser'].includes(state);
  });

  return { checkTimesToNext, show };
};

export const useNotificationPromotion = () => {
  const { enableNotificationState } = useNotificationCenterContracts();
  const { checkTimesToNext } = useCheckNotificationState();
  const dialog = useDialog();
  const notification = useNotification();
  const { items, store } = useContext(StorageContext);
  const { t } = useTranslation();
  const sendAppEvent = useSendAppEvent();
  const { parent } = useContext(AppEventContext);

  const checkState = items.get(
    '[LocalStorageKey] NotificationCheckState'
  ) as NotificationCheckState;

  const checkTimes = checkState?.checkTimes ?? 'first';

  if (checkTimes === 'first') {
    sendAppEvent({
      payload: {
        cat: 'f',
        n: 'NotificationDialogItemView',
        parent,
      },
      type: 'item-loaded',
    });
  }

  const close = useMemoizedFn(() => {
    store.setItem('[LocalStorageKey] NotificationCheckState', {
      checkTimes: checkTimesToNext.get(checkTimes),
      lastCheckTime: Date.now(),
    });
    dialog.closeDialog();
  });

  const turnOn = useMemoizedFn((e: React.MouseEvent<HTMLElement>) => {
    const id = e.currentTarget.id;
    enableNotificationState().then((response: boolean) => {
      if (response) {
        store.setItem('[LocalStorageKey] NotificationCheckState', {
          checkTimes: checkTimesToNext.get(checkTimes),
          lastCheckTime: Date.now(),
        });
      } else {
        notification.notify({
          color: 'error',
          title: t('notificationPromotion.turnOnFailed'),
          type: 'enable-notification-failed',
        });
      }

      sendAppEvent({
        payload: {
          n: id,
          parent,
          v: response ? 'succeed' : 'failed',
        },
        type: 'feature-click',
      });
    });

    dialog.closeDialog();
  });

  return { close, turnOn };
};
