import { useBatteryContextMenuItems } from '@components/battery-card/use-battery-card.ts';
import ErrorIcon from '@mui/icons-material/Error';
import { type IconButtonProps } from '@vantage/ampersand-ui/IconButton';
import { type SvgIconProps } from '@vantage/ampersand-ui/SvgIcon';
import { IconButton } from '@widgets/index';

import { useBatteryHealthInfo } from '../use-battery-health';
const BatteryAlertIconButton = (
  props: {
    icon?: SvgIconProps;
    root?: IconButtonProps;
  } = {}
) => {
  const { batteryHealthInfo, clickIcon } = useBatteryHealthInfo();
  const contextMenuItems = useBatteryContextMenuItems();
  const { icon = {}, root = {} } = props;

  return (
    (batteryHealthInfo.isPowerDriverMissing ||
      batteryHealthInfo.isBatteryError ||
      batteryHealthInfo.isNotSupportBattery) &&
    contextMenuItems.length > 0 && (
      <IconButton
        color="error"
        id="batteryDriverAlert-iconButton"
        onClick={clickIcon}
        tooltipProps={{
          placement: 'top',
          titleKey: 'battery.alert',
        }}
        {...root}
      >
        <ErrorIcon {...icon} />
      </IconButton>
    )
  );
};

export { BatteryAlertIconButton };
