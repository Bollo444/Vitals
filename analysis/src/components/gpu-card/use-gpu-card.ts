import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { HardwareResourceContext } from '@contexts/hardware-resource';
import { useContext, useState } from 'react';

const useGpuCard = () => {
  const { gpuEvent } = useContext(HardwareResourceContext);
  const [gpuInfo, setGpuInfo] = useState({
    name: '',
    utilization: -1,
  });

  gpuEvent.useSubscription((gpu) => {
    const gpuUtilization = Math.floor(gpu.utilization);
    setGpuInfo({
      name: gpu.name,
      utilization: gpuUtilization,
    });
  });

  useItemLoadStatus('f', 'GpuCard');

  return {
    gpuInfo,
  };
};

export { useGpuCard };
