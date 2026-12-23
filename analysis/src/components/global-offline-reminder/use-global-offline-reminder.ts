import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { GlobalOfflineContext } from '@contexts/global-offline';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useLauncher, useWinRTNetwork } from '@vantage/core-hooks';
import { useCreation } from 'ahooks';
import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const useGlobalOfflineReminder = () => {
  const { t } = useTranslation();
  const { setShow, show } = useContext(GlobalOfflineContext);
  const { online } = useWinRTNetwork();
  const [close, setClose] = useState(false);

  useItemLoadStatus(
    'f',
    'globalOfflineReminder',
    {
      online,
    },
    show
  );

  const onClose = () => {
    setClose(true);
  };
  const { launchUri } = useLauncher();

  const contextMenuItems = useCreation(
    () =>
      show
        ? [
            {
              action: () => {
                launchUri('ms-settings:network-status');
              },
              icon: OpenInNewIcon,
              id: 'openWindowsNetwork-Button',
              label: t('globalOffline.windowsNetwork'),
            },
            {
              action: onClose,
              icon: CloseIcon,
              id: 'globalOfflineClose-Button',
              label: t('close'),
            },
          ]
        : [],
    [show]
  );

  useEffect(() => {
    setShow(!online && !close);
  }, [online, close, setShow]);

  return { contextMenuItems, onClose, show };
};

export const useGlobalOfflineContext = () => {
  const [show, setShow] = useState(false);
  return {
    setShow,
    show,
  };
};
