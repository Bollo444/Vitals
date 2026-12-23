import { GlobalContext } from '@contexts/global';
import { NotificationCenterContext } from '@contexts/notification-center';
import { useNotificationCenterContracts } from '@hooks/useNotificationCenter';
import { useMount, useUpdateEffect } from 'ahooks';
import { useContext, useState } from 'react';

export const useNotification = () => {
  const { getDisturbState } = useNotificationCenterContracts();
  const { hyp } = useContext(GlobalContext);
  const { updateDisturbStateEvent } = useContext(NotificationCenterContext);
  const [disturb, setDisturb] = useState<{
    available: boolean;
    state: boolean;
  }>({
    available: false,
    state: true,
  });

  useMount(() => {
    if (!Boolean(hyp['NotificationCenterDontDisturb'])) return;
    getDisturbState().then((state) => {
      setDisturb(state);
    });
  });

  useUpdateEffect(() => {
    updateDisturbStateEvent.emit(disturb);
  }, [disturb]);

  return { disturb, setDisturb };
};
