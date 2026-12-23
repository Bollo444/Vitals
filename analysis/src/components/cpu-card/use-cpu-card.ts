import { GlobalContext } from '@contexts/global';
import { HardwareResourceContext } from '@contexts/hardware-resource';
import { useLauncher } from '@vantage/core-hooks';
import { useContext, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useItemLoadStatus } from '../app-event/use-send-app-event';

const useCPUCard = () => {
  const { t } = useTranslation();
  const { info } = useContext(GlobalContext);
  const { hw } = info;
  const { launchUri } = useLauncher();
  const [cpuInfo, updateCPUInfo] = useState({
    total: '-- GHz',
    percent: -1,
    isHigh: false,
  });
  const title = t(hw.machineType === 4 ? 'CPU' : 'processor');
  const highCPUStartTime = useRef(-1);
  const { cpuEvent } = useContext(HardwareResourceContext);

  cpuEvent.useSubscription(({ ghz, load }) => {
    updateCPUInfo({
      total: `${ghz.toFixed(2)} GHz`,
      percent: Math.floor(load),
      isHigh:
        highCPUStartTime.current !== -1 &&
        load === 100 &&
        Date.now() - highCPUStartTime.current >= 5000,
    });
    if (load !== 100) {
      highCPUStartTime.current = -1;
    } else if (highCPUStartTime.current === -1) {
      highCPUStartTime.current = Date.now();
    }
  });

  const contextMenuItems = [
    {
      id: 'cpuContextMenu-learnMore',
      label: 'learnMoreSentenceCase',
      action: () => {
        launchUri('ms-settings:about');
      },
    },
  ];

  useItemLoadStatus('f', 'CPUCard');

  return {
    title,
    cpuInfo,
    contextMenuItems,
  };
};

export { useCPUCard };
