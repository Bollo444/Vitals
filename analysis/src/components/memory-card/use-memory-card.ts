import { HardwareResourceContext } from '@contexts/hardware-resource';
import { useFormatBytes } from '@hooks/useFormatBytes';
import { useLogger } from '@hooks/useLogger';
import { getMemoryUsage } from '@vantage/core-bridge';
import { useLauncher } from '@vantage/core-hooks';
import { useMount } from 'ahooks';
import { useContext, useState } from 'react';
import { useItemLoadStatus } from '../app-event/use-send-app-event';

const useMemoryCard = () => {
  const { info } = useLogger();
  const { launchUri } = useLauncher();
  const [memoryInfo, updateMemoryInfo] = useState({
    total: '--',
    used: '--',
    percent: -1,
  });
  const { formatBytes } = useFormatBytes();
  const { memoryEvent } = useContext(HardwareResourceContext);

  memoryEvent.useSubscription((memoryUsage) => {
    const { totalSizeInBytes, avaliableSize } = memoryUsage;
    const used = totalSizeInBytes - avaliableSize;
    updateMemoryInfo({
      total: formatBytes(totalSizeInBytes, 0),
      used: formatBytes(used, 1),
      percent: Math.floor((used / totalSizeInBytes) * 100),
    });
  });

  const contextMenuItems = [
    {
      id: 'memoryContextMenu-learnMore',
      label: 'learnMoreSentenceCase',
      action: () => {
        launchUri('ms-settings:about');
      },
    },
  ];

  useItemLoadStatus('f', 'MemoryCard');

  useMount(() => {
    getMemoryUsage()
      .then(({ memory }) => {
        const { total, used } = memory;
        updateMemoryInfo({
          total: formatBytes(total, 0),
          used: formatBytes(used, 1),
          percent: Math.floor((used / total) * 100),
        });
      })
      .catch((err) => info('getMemoryUsage', err));
  });

  return {
    memoryInfo,
    contextMenuItems,
  };
};

export { useMemoryCard };
