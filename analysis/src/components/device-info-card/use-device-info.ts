import { GlobalContext } from '@contexts/global';
import { useNavigate } from '@hooks/useNavigate';
import { useNotification } from '@hooks/useNotification';
import allInOne from '@images/all-in-one.svg';
import desktop from '@images/consumer-desktop.svg';
import laptop from '@images/consumer-laptop.svg';
import tablet from '@images/windows-tablet.svg';
import { type DeviceCardCompactMode } from '@pages/home/device-card/device-card';
import { ROUTER_MAP } from '@routes/config';
import { useCreation, useMemoizedFn } from 'ahooks';
import { useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';

export const useDeviceInfo = () => {
  const notificationImp = useNotification();
  const { hyp, info } = useContext(GlobalContext);
  const { hw } = info;
  const navigate = useNavigate();
  const { t } = useTranslation();

  const DEF_STR = 'XXXXXXXXXXXXX';
  const DEF_DEVICE_INFO = {
    bios: DEF_STR,
    family: DEF_STR,
    pn: DEF_STR,
    sn: null,
  };

  const {
    biosVersion: bios,
    family,
    mtm: pn,
    serialnumber: sn,
  } = hw ?? DEF_DEVICE_INFO;

  useItemLoadStatus('f', 'DeviceInfoCard');

  const copyWithNotification = (
    text: string,
    notification: {
      title: string;
      type: string;
    }
  ) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        notificationImp.notify({
          color: 'success',
          title: notification.title,
          type: notification.type,
        });
      })
      .catch(() => {
        notificationImp.notify({
          color: 'error',
          title: t('copyFailedTip'),
          type: notification.type,
        });
      });
  };

  const copyAll = useMemoizedFn(() => {
    const copyText = deviceDetailItems
      .map((i) => `${i.label}: ${i.value}`)
      .join(', ');
    copyWithNotification(copyText, {
      title: t('copyAllTip'),
      type: 'copy-all',
    });
  });

  const contextMenuItems = useMemo(() => {
    return [
      {
        action: copyAll,
        id: 'deviceInfoContextMenu-copyAll',
        label: 'copyAll',
        metrics: { name: 'DeviceInfo.CopyAll' },
      },
      ROUTER_MAP['DeviceDetail'].disabled === false
        ? {
            action: () => {
              navigate('/device');
            },
            id: 'deviceInfoContextMenu-deviceDetails',
            label: 'deviceDetails',
            metrics: { name: 'DeviceInfo.DeviceDetails' },
          }
        : false,
      ROUTER_MAP['Power'].disabled === false
        ? {
            action: () => {
              navigate('/device/device-settings/power');
            },
            id: 'deviceInfoContextMenu-deviceSettings',
            label: 'deviceSettings',
            metrics: { name: 'DeviceInfo.DeviceSettings' },
          }
        : false,
    ].filter(Boolean) as {
      action: () => void;
      disabled?: boolean;
      id: string;
      label: string;
    }[];
  }, [navigate, copyAll]);

  const deviceDetailItems = [
    {
      action: () => {
        copyWithNotification(`${sn}`, {
          title: t('copyTip', { label: t('SN') }),
          type: 'copy-SN',
        });
      },
      id: 'serialNumber',
      label: 'SN',
      value: sn,
    },
    {
      action: () => {
        copyWithNotification(`${pn}`, {
          title: t('copyTip', { label: t('PN') }),
          type: 'copy-PN',
        });
      },
      id: 'productNumber',
      label: 'PN',
      value: pn,
    },
    {
      action: () => {
        copyWithNotification(`${bios}`, {
          title: t('copyTip', { label: t('BIOS') }),
          type: 'copy-BIOS',
        });
      },
      id: 'biosVersion',
      label: 'BIOS',
      value: bios,
    },
  ];

  const { deviceImage, deviceImageAlt } = useCreation(() => {
    let img = '';
    let alt = '';

    switch (hw.enclosureType.toLowerCase()) {
      case 'allinone':
        img = allInOne;
        alt = t('a11y.deviceInfo.allInOneComputer');
        break;
      case 'convertible':
      case 'laptop':
      case 'notebook':
        img = laptop;
        alt = t('a11y.deviceInfo.laptop');
        break;
      case 'desktop':
      case 'tower':
      case 'workstation':
        img = desktop;
        alt = t('a11y.deviceInfo.desktopComputer');
        break;
      case 'detachable':
      case 'tablet':
        img = tablet;
        alt = t('a11y.deviceInfo.computer');
        break;
    }
    return { deviceImage: img, deviceImageAlt: alt };
  }, [hw]);

  return {
    compactMode:
      (hyp['DeviceInfoCard'] as { compactMode: DeviceCardCompactMode })
        ?.compactMode ?? 'two-column',
    contextMenuItems,
    copyAll,
    deviceDetailItems,
    deviceImage,
    deviceImageAlt,
    family,
  };
};
