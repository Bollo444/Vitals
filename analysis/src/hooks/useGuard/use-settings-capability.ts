import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useSettingsCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { hw } = info;
  return () => {
    const desktop = hw.machineType === 4;

    return {
      AdvancedDeviceSettings: false,
      Audio: !desktop,
      DisplayCamera: false,
      Gestures: false,
      InputAccessories: false,
      Modes: hyp['ModesSubApp'] === true,
      Power: !desktop,
      PrivacyProtection: false,
      SmartSettings: !hw.isArm,
      Widgets: hyp['SettingsWidgets'] === true && !info.os.isSMode && !desktop,
    };
  };
};

export { useSettingsCapability };
