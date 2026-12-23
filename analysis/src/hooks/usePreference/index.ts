import { NotificationCenterContext } from '@contexts/notification-center';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import { useContext, useState } from 'react';

export const usePreference = () => {
  const [preferenceState, setPreferenceState] = useState<{
    [key: string]: { available: boolean; state: boolean };
  }>({});

  const { disturbStateEvent, updateDisturbStateEvent } = useContext(
    NotificationCenterContext
  );

  const updatePreference: (val: {
    [key: string]: { available: boolean; state: boolean };
  }) => void = useMemoizedFn((val) => {
    if (val['notificationCenter.disturb']) {
      updateDisturbStateEvent.emit(val['notificationCenter.disturb']);
    }

    container.send('device', 'preferenceSettings', preferenceState);
  });

  disturbStateEvent.useSubscription((e) => {
    setPreferenceState({
      ...preferenceState,
      'notificationCenter.disturb': e,
    });
  });

  useUpdateEffect(() => {
    updatePreference(preferenceState);
  }, [preferenceState]);

  return { preferenceState, setPreferenceState };
};
