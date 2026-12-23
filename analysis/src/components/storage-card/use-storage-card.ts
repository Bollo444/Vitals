import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { GlobalContext } from '@contexts/global';
import { useFormatBytes } from '@hooks/useFormatBytes';
import { getDiskUsage, launchPredefinedApp } from '@vantage/core-bridge';
import { useLauncher } from '@vantage/core-hooks';
import { useInterval } from 'ahooks';
import { useContext, useState } from 'react';

const useStorageCard = () => {
  const { launchUri } = useLauncher();
  const [storageUsage, updateStorageUsage] = useState({
    total: '--',
    used: '--',
    percent: -1,
  });
  const { formatBytes } = useFormatBytes();
  const { hyp } = useContext(GlobalContext);
  const highStorageUsage = storageUsage.percent > 95;

  useInterval(
    () => {
      getDiskUsage().then(({ disk }) => {
        const partitionsSizes = (
          disk.disks as {
            partitions: {
              avaliableSize: number;
              sizeInBytes: number;
            }[];
          }[]
        ).reduce(
          (prev, cur) => {
            const partitions = cur.partitions.reduce(
              (prev, cur) => {
                prev.avaliableSize += cur.avaliableSize;
                prev.sizeInBytes += cur.sizeInBytes;
                return prev;
              },
              {
                avaliableSize: 0,
                sizeInBytes: 0,
              }
            );
            prev.avaliableSize += partitions.avaliableSize;
            prev.sizeInBytes += partitions.sizeInBytes;
            return prev;
          },
          {
            avaliableSize: 0,
            sizeInBytes: 0,
          }
        );

        updateStorageUsage({
          total: formatBytes(partitionsSizes.sizeInBytes, 1),
          used: formatBytes(
            partitionsSizes.sizeInBytes - partitionsSizes.avaliableSize,
            1
          ),
          percent: Math.floor(
            ((partitionsSizes.sizeInBytes - partitionsSizes.avaliableSize) /
              partitionsSizes.sizeInBytes) *
              100
          ),
        });
      });
    },
    Number(hyp.HardwareResourceFetchInterval) || 1000,
    { immediate: true }
  );

  const contextMenuItems = [
    {
      id: 'storageContextMenu-learnMore',
      label: 'learnMoreSentenceCase',
      action: async () => {
        let result = false;
        try {
          result = await launchPredefinedApp('disk-management');
        } catch {}

        if (!result) {
          launchUri('ms-settings:storagesense');
        }
      },
    },
  ];

  useItemLoadStatus('f', 'StorageCard');

  return {
    highStorageUsage,
    storageUsage,
    contextMenuItems,
  };
};

export { useStorageCard };
