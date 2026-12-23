import { useItemInViewport } from '@components/app-event/use-send-app-event';
import { GlobalContext } from '@contexts/global';
import { useSystemUpdateCapability } from '@guards/use-system-update-capability';
import { useNonModal } from '@hooks/useNonModal';
import { useWinRTNetwork } from '@vantage/core-hooks';
import { useCreation, useMemoizedFn, useUnmount } from 'ahooks';
import { useContext, useEffect, useRef } from 'react';
import { useState } from 'react';

export const useCheckUpdate = () => {
  const {
    closeNonModal: closeSystemUpdate,
    open: systemUpdateOpen,
    openNonModal: openSystemUpdate,
  } = useNonModal('su');
  const { hyp } = useContext(GlobalContext);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [systemUpdateDisabled, setSystemUpdateDisabled] = useState(true);
  const [checking, setChecking] = useState(false);
  const winRTNetwork = useWinRTNetwork();
  const getSUCapability = useSystemUpdateCapability();

  const hidden = useCreation(() => !getSUCapability()['SystemUpdate'], []);
  const onCheckUpdateClicked = useMemoizedFn(() => {
    setChecking(true);
    openSystemUpdate();
  });
  const handleClose = () => {
    setChecking(false);
    closeSystemUpdate();
  };

  useEffect(() => {
    setSystemUpdateDisabled(!winRTNetwork.online || checking);
  }, [winRTNetwork, checking]);

  useUnmount(() => {
    closeSystemUpdate();
  });

  useItemInViewport(buttonRef.current, {
    threshold:
      (hyp['InViewportThreshold'] as { dashboardCard: number })
        ?.dashboardCard || 1,
  });

  return {
    buttonRef,
    handleClose,
    hidden,
    onCheckUpdateClicked,
    systemUpdateDisabled,
    systemUpdateOpen,
  };
};
