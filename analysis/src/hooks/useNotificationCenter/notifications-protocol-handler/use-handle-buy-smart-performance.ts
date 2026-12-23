import { IframeModal } from '@components/iframe-modal';
import { GlobalContext } from '@contexts/global';
import { useDialog } from '@hooks/useDialog';
import { createSHA, useSanitizeUrl } from '@vantage/core-hooks';
import { useContext } from 'react';

export const useHandleBuySmartPerformance = () => {
  const dialog = useDialog();
  const sanitizeUrl = useSanitizeUrl();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const clientID = import.meta.env.PUBLIC_PC_SUPPORT_CLIENT_ID;
  const { info } = useContext(GlobalContext);
  const handleBuySmartPerformance = async () => {
    const sha256 = createSHA('SHA-256');

    const hash = await sha256(
      info.hw.serialnumber + info.hw.mtm + window.btoa(clientID)
    );

    const purchaseURL = sanitizeUrl(
      `${apiRoot}/upgradewarranty?serial=${info.hw.serialnumber}&mtm=${info.hw.mtm}&smartperformance=true&source=companion&hash=${hash}&clientTag=SmartPerformanceWebApp`
    );

    dialog.openDialog(IframeModal, {
      childrenProps: { name: 'BuySmartPerformance', url: purchaseURL },
      disableClose: true,
    });
  };

  return { handleBuySmartPerformance };
};
