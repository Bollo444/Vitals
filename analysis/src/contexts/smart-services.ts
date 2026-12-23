import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export interface PerformanceScanInfo {
  isCancel: boolean;
  percentage: number;
  status: PerformanceScanState;
}

export type StateKey =
  | 'SmartLock.menuRequested'
  | 'SmartLock.reRequestOrderStatus'
  | 'SmartPerformance.menuRequested'
  | 'SmartPerformance.reRequestOrderStatus'
  | 'Warranty.reRequestOrderStatus';

type PerformanceScanState = 'Completed' | 'NotStart' | 'Running';

interface SmartServicesProps {
  setSmartPerformanceScanInfo: (info: Partial<PerformanceScanInfo>) => void;
  smartPerformanceScanInfo: PerformanceScanInfo;
  state: Map<StateKey, unknown>;
}

export const SmartServicesContext = createContext<SmartServicesProps>({
  setSmartPerformanceScanInfo: noop,
  smartPerformanceScanInfo: {
    isCancel: false,
    percentage: 0,
    status: 'NotStart',
  },
  state: new Map(),
});
