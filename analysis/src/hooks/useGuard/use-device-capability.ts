import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useDeviceCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { hw } = info;

  return () => {
    return {
      DeviceDetail: !hyp['DisableDeviceDetail'],
      DeviceSettings: true,
      HighDensityBattery: !hw.isArm,
      MyDevice: true,
      Settings: hyp['DisableAppPreference'] !== true,
      SupportDetail: !hw.isArm,
    };
  };
};

export { useDeviceCapability };
