import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useHardwareScanCapability: () => () => Partial<Record<RouteID, boolean>> = () => {
  const { hyp } = useContext(GlobalContext);

  return () => {
    const hardwareScanSubApp = hyp['HardwareScanSubApp'] === true;

    return {
      Advanced:
        hardwareScanSubApp && Boolean(hyp['ExperimentalHardwareScanNewUI']),
      HardwareScan: hardwareScanSubApp,
      HardwareScanResults: hardwareScanSubApp,
      Snapshot: hardwareScanSubApp,
      ThermalMonitor: hardwareScanSubApp,
    };
  };
};

export { useHardwareScanCapability };
