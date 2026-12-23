import { useBatteryContextMenuItems } from '@components/battery-card/use-battery-card.ts';
import { BatteryHealth } from '@mui/icons-material';
import { type IconButtonProps } from '@vantage/ampersand-ui/IconButton';
import { type SvgIconProps } from '@vantage/ampersand-ui/SvgIcon';
import { IconButton } from '@widgets/index';
import { useTranslation } from 'react-i18next';

import {
  batteryStatusGood,
  mapBatteryStatusToConditionName,
  useBatteryHealthInfo,
} from '../use-battery-health';

const BatteryHealthIconButton = (
  props: {
    icon?: SvgIconProps;
    root?: IconButtonProps;
  } = {}
) => {
  const { t } = useTranslation();
  const { batteryHealthInfo, clickIcon } = useBatteryHealthInfo();
  const contextMenuItems = useBatteryContextMenuItems();
  const { icon = {}, root = {} } = props;

  const conditionName =
    mapBatteryStatusToConditionName[batteryHealthInfo.batteryStatus] || '';
  const ddActionName = `Battery health on Dashboard: ${conditionName}`;
  const tooltip = t('battery.capacity.status', {
    status: t(`battery.capacity.status.${conditionName}`),
  });
  return (
    batteryHealthInfo.isAvailable &&
    !batteryHealthInfo.isPowerDriverMissing &&
    batteryHealthInfo.batteryStatus !== batteryStatusGood &&
    !batteryHealthInfo.isBatteryError &&
    !batteryHealthInfo.isNotSupportBattery &&
    contextMenuItems.length > 0 && (
      <IconButton
        color={
          mapBatteryStatusToConditionName[batteryHealthInfo.batteryStatus] ===
          'Fair'
            ? 'warning'
            : 'error'
        }
        id="batteryHealth-iconButton"
        onClick={clickIcon}
        tooltipProps={{
          placement: 'top',
          title: tooltip,
          titleKey: ddActionName,
        }}
        {...root}
      >
        <BatteryHealth {...icon} />
      </IconButton>
    )
  );
};

export { BatteryHealthIconButton };
