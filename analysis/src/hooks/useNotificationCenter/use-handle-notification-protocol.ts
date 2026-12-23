import { ActivateContext } from '@contexts/activate';
import { useContext } from 'react';

import {
  useHandleBuySmartPerformance,
  useHandleRestartReminder,
  useHandleWarrantyUpgrade,
} from './notifications-protocol-handler';

export const useHandleNotificationProtocol = () => {
  const { eventEmitter: activateEmitter } = useContext(ActivateContext);
  const { handleUpgradeWarranty } = useHandleWarrantyUpgrade();
  const { handleBuySmartPerformance } = useHandleBuySmartPerformance();
  const { handleRestartReminder } = useHandleRestartReminder();

  activateEmitter.useSubscription(({ pathname }) => {
    if (pathname === '/warranty-upgrade') {
      handleUpgradeWarranty();
    } else if (pathname === '/buy-smart-performance') {
      handleBuySmartPerformance();
    } else if (pathname === '/restart-reminder') {
      handleRestartReminder();
    }
  });
};
