import { NetworkInfo } from '@contexts/hardware-resource';
import { HardwareResourceContext } from '@contexts/hardware-resource';
import CableIcon from '@mui/icons-material/Cable';
import SignalWifiStatusbarNullIcon from '@mui/icons-material/SignalWifiStatusbarNull';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { SvgIconProps, SvgIconTypeMap, SxProps, Theme } from '@vantage/ampersand-ui';
import { type OverridableComponent } from '@vantage/ampersand-ui/OverridableComponent';
import { useLauncher } from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import { useContext, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';
import { SecuredWiFi, UnSecuredWiFi } from './network-icon';

export interface NetworkCardProps {
  category: string;
  downloadSpeed: string;
  downloadUnit: string;
  icon:
    | (OverridableComponent<SvgIconTypeMap> & { muiName: string })
    | React.FC<any>;
  iconProps:
    | undefined
    | { bars?: number; color?: SvgIconProps['color']; sx?: SxProps<Theme> };
  name: string;
  security: string;
  signal: string;
  status: string;
  uploadSpeed: string;
  uploadUnit: string;
}

export const useNetworkCard = () => {
  const { t } = useTranslation();
  const { launchUri } = useLauncher();
  const [networks, setNetworks] = useState<NetworkInfo[]>([]);
  const { networkEvent } = useContext(HardwareResourceContext);

  networkEvent.useSubscription((networks) => {
    setNetworks(networks);
  });

  useItemLoadStatus('f', 'NetworkCard');

  const networkSpeedTransform: (data: number) => string[] = useMemoizedFn(
    (data: number) => {
      if (data <= 1024) {
        return ['≤1', 'Kbps'];
      }

      const dataKbps = data / 1024;
      if (dataKbps > 1 && dataKbps < 1024) {
        return [`${Math.round(dataKbps)}`, 'Kbps'];
      }

      if (dataKbps >= 1024 && dataKbps < 1024 ** 2) {
        return [`${(dataKbps / 1024).toFixed(1)}`, 'Mbps'];
      }

      return [`${(dataKbps / 1024 ** 2).toFixed(1)}`, 'Gbps'];
    }
  );

  const signalMap = useRef<number[]>([1, 1, 2, 3]);
  const [networkProps, setNetworkProps] = useState<NetworkCardProps>({
    category: '',
    downloadSpeed: '0',
    downloadUnit: 'Kbps',
    icon: SignalWifiStatusbarNullIcon,
    iconProps: undefined,
    name: t('network.searching'),
    security: '',
    signal: t('network.disconnected'),
    status: t('network.disconnected'),
    uploadSpeed: '0',
    uploadUnit: 'Kbps',
  });

  useUpdateEffect(() => {
    if (!networks) {
      return;
    }

    const networkProps: NetworkCardProps = {
      category: '',
      downloadSpeed: '0',
      downloadUnit: 'Kbps',
      icon: WifiOffIcon,
      iconProps: undefined,
      name: t('network.offline'),
      security: '',
      signal: t('network.disconnected'),
      status: t('network.disconnected'),
      uploadSpeed: '0',
      uploadUnit: 'Kbps',
    };

    if (networks.length === 0) {
      setNetworkProps(networkProps);
      return;
    }

    let network = networks.find((network) => !network.isWlan);
    if (!network) {
      network = networks[0];
    }
    if (network.connectivityLevel === 'none') {
      return;
    }
    const isSecured = network.encryptionType !== 'none';
    networkProps.name = network.name;

    if (network.isWlan) {
      networkProps.icon = isSecured ? SecuredWiFi : UnSecuredWiFi;
      networkProps.iconProps = {
        bars: signalMap.current[network.signalBars - 1],
      };
      networkProps.security = t(`network.${isSecured ? '' : 'un'}secured`);
    } else {
      networkProps.icon = CableIcon;
      networkProps.iconProps = { color: 'info' };
      if (network.category === 'public' || network.category === 'private') {
        networkProps.category = t(`network.${network.category}`);
      } else {
        networkProps.category = '';
      }
    }

    networkProps.signal = network.isWlan
      ? t(`network.signal.level${network.signalBars}`)
      : '';
    networkProps.status = t('network.connected');
    const [uploadSpeed, uploadUnit] = networkSpeedTransform(
      network.uploadSpeedBps
    );
    const [downloadSpeed, downloadUnit] = networkSpeedTransform(
      network.downloadSpeedBps
    );
    networkProps.uploadSpeed = uploadSpeed;
    networkProps.uploadUnit = uploadUnit;
    networkProps.downloadSpeed = downloadSpeed;
    networkProps.downloadUnit = downloadUnit;

    setNetworkProps(networkProps);
  }, [networks]);

  const contextMenu = [
    {
      action: () => {
        launchUri('ms-settings:network-status');
      },
      id: 'networkContextMenu-learnMore',
      label: t('learnMoreSentenceCase'),
      metrics: { name: 'Network.LearnMore' },
    },
  ];

  return {
    contextMenu,
    networkProps,
  };
};
