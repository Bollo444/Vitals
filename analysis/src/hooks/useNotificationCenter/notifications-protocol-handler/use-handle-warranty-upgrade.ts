import { IframeModal } from '@components/iframe-modal';
import { GlobalContext } from '@contexts/global';
import { useDialog } from '@hooks/useDialog';
import { useSanitizeUrl } from '@vantage/core-hooks';
import { useContext } from 'react';

export const useHandleWarrantyUpgrade = () => {
  const dialog = useDialog();
  const sanitizeUrl = useSanitizeUrl();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const { info } = useContext(GlobalContext);
  const handleUpgradeWarranty = () => {
    const upgradeWarrantyUrl = sanitizeUrl(
      `${apiRoot}/upgradewarranty?serial=${info.hw.serialnumber}&mtm=${info.hw.mtm}&source=companion`
    );
    if (info.hw.isArm) {
      const warrantyUrl = `${apiRoot}/warrantylookup?sn=${info.hw?.serialnumber}&mtm=${info.hw?.mtm}&upgrade&cid=ww:apps:pikjhe&utm_source=Companion&utm_medium=Native&utm_campaign=Warranty&source=COMPANION`;
      window.open(warrantyUrl, '_blank', 'noopener noreferrer');
    } else {
      dialog.openDialog(IframeModal, {
        childrenProps: { name: 'WarrantyUpgrade', url: upgradeWarrantyUrl },
        disableClose: true,
      });
    }
  };

  return { handleUpgradeWarranty };
};
