import { GlobalContext } from '@contexts/global';
import {
  Cpu,
  Gpu,
  type HardwareResourcePayload,
  MemoryUsage,
  type NetworkInfo,
} from '@contexts/hardware-resource';
import { useZYMachine } from '@hooks/useZYMachine';
import { monitorPerformance } from '@vantage/core-bridge';
import { useEventEmitter, useMemoizedFn, useMount, useUnmount } from 'ahooks';
import { once } from 'es-toolkit/function';
import { lowerFirst } from 'es-toolkit/string';
import { useContext, useRef } from 'react';

import { useLogger } from '../useLogger';

const useHardwareResource = () => {
  const cpuEvent = useEventEmitter<Cpu>();
  const memoryEvent = useEventEmitter<MemoryUsage>();
  const gpuEvent = useEventEmitter<Gpu>();
  const networkEvent = useEventEmitter<NetworkInfo[]>();
  const { hyp, info: machineInfo } = useContext(GlobalContext);
  const { os } = machineInfo;
  const { info } = useLogger();
  const cancelRef = useRef({ cancel: () => false });
  const { isZYMachine } = useZYMachine();

  const callback = useMemoizedFn(
    ({
      payload,
    }: {
      payload: Omit<HardwareResourcePayload, 'networks'> & {
        networks: (Omit<
          NetworkInfo,
          | 'authenticationType'
          | 'category'
          | 'connectivityLevel'
          | 'encryptionType'
        > & {
          authenticationType: string;
          category: string;
          connectivityLevel: string;
          encryptionType: string;
        })[];
      };
    }) => {
      const { cpuGhz, cpuLoad, gpu, memoryUsage, networks } = payload;
      cpuEvent.emit({ ghz: cpuGhz, load: cpuLoad });
      memoryEvent.emit(memoryUsage);

      if (gpu) {
        gpuEvent.emit(gpu);
      }

      if (networks) {
        networkEvent.emit(
          networks.map(
            (i) =>
              ({
                ...i,
                authenticationType: lowerFirst(i.authenticationType),
                category: lowerFirst(i.category),
                connectivityLevel: lowerFirst(i.connectivityLevel),
                encryptionType: lowerFirst(i.encryptionType),
              }) as NetworkInfo
          )
        );
      }
    }
  );

  const monitor = useMemoizedFn(() => {
    monitorPerformance(
      callback,
      cancelRef.current,
      Number(hyp.HardwareResourceFetchInterval) || 1000
    ).catch((err) => info('performance monitor', err));
  });

  useMount(() => {
    if (os.country === 'CN' || isZYMachine) {
      once(monitor)();
    }
  });

  useUnmount(() => {
    cancelRef.current.cancel();
    cancelRef.current = { cancel: () => false };
  });

  return { cpuEvent, gpuEvent, memoryEvent, networkEvent };
};

export { useHardwareResource };
