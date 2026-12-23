import { useZYMachine } from '@hooks/useZYMachine';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { Portal } from '@vantage/ampersand-ui';
import { VantageLena } from '@widgets/vantage-lena';
import { useMount } from 'ahooks';
import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import React, { useState } from 'react';

import { DialogLayer } from './dialog/dialog';
import { NotificationLayer } from './notification/notification';
import { useOverlay } from './use-overlay';

export const Overlay: React.FC<{ ready: EventEmitter<boolean> }> = ({
  ready,
}) => {
  const {
    dialogDisableEnforceFocus,
    handleChatWindowVisible,
    handleDialogVisibleChange,
    handleLenaAvailabilityChange,
    isOverlayOpen,
  } = useOverlay();

  const { isZYMachine } = useZYMachine();

  const [isHideLenaOverlay, setIsHideLenaOverlay] = useState(false);

  useMount(() => {
    container.addReceiver((appMessage: AppMessage) => {
      if (
        appMessage.messageType === 'shadowMenuForModal' &&
        appMessage.payload
      ) {
        const payload = appMessage.payload as { isShadowMenu: boolean };
        setIsHideLenaOverlay(payload.isShadowMenu);
      }
    });
  });

  return (
    <>
      <DialogLayer
        dialogDisableEnforceFocus={dialogDisableEnforceFocus}
        onVisibleChange={handleDialogVisibleChange}
        ready={ready}
      ></DialogLayer>
      <NotificationLayer></NotificationLayer>
      {!isZYMachine && (
        <Portal>
          <VantageLena
            isOverlayOpen={isOverlayOpen || isHideLenaOverlay}
            onAvailabilityChange={handleLenaAvailabilityChange}
            onChatWindowVisible={handleChatWindowVisible}
          />
        </Portal>
      )}
    </>
  );
};
