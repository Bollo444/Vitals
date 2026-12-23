import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { showWelcomeSession } from '@components/layout/use-layout';
import { GlobalContext } from '@contexts/global.ts';
import { sendContract } from '@vantage/core-bridge';
import { useLocalForage, useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useMount } from 'ahooks';
import { useContext } from 'react';

export const useShowSmartMeetingModal = () => {
  const { hyp } = useContext(GlobalContext);
  const [smartMeetingState, updateSmartMeetingState] = useLocalForageState<{
    version: number;
  }>('[LocalStorageKey] SmartMeetingState', { version: 0 });
  const [promotionState, updatePromotionState] = useLocalForageState<{
    version: number;
  }>('[LocalStorageKey] SmartMeetingPromotionState', { version: 0 });

  const canShow = useMemoizedFn(() => {
    if (showWelcomeSession) {
      updateSmartMeetingState({ version: 0 });
      return false;
    }

    if (hyp['SettingsGestureMuteDialog'] !== true) {
      return false;
    }

    return smartMeetingState!.version <= 0;
  });

  const canPromote = useMemoizedFn(() => {
    if (hyp['SettingsGestureMutePromotion'] === false) {
      return false;
    }

    if (showWelcomeSession) {
      updatePromotionState({ version: 0 });
      return false;
    }

    return promotionState!.version <= 0;
  });

  const promote = useMemoizedFn(() => {
    const payload = {
      settingList: [
        {
          key: 'Action',
          value: 'Message',
        },
      ],
    };

    sendContract({
      command: 'ShowPromotion',
      contract: 'SystemManagement.Detection',
      payload: JSON.stringify(payload),
    }).then((result) => {
      const ret = result.settingList.find(
        (n: { key: string; value: number | string }) => n.key === 'ErrorCode'
      );
      if (ret) {
        if (ret.value === '0') {
          updatePromotionState({ version: Date.now() });
        }
      }
    });
  });

  return { canPromote, canShow, promote };
};

export const useSmartMeeting = () => {
  const { setItem } = useLocalForage();

  useItemLoadStatus('d');

  useMount(() => {
    setItem('[LocalStorageKey] SmartMeetingState', { version: Date.now() });
  });
};
