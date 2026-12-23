import { useBatteryContextMenuItems } from '@components/battery-card/use-battery-card.ts';
import GppGoodIcon from '@mui/icons-material/GppGood';
import { type IconButtonProps } from '@vantage/ampersand-ui/IconButton';
import { type SvgIconProps } from '@vantage/ampersand-ui/SvgIcon';
import { IconButton } from '@widgets/index';

import { useBatteryWarrantyStatus } from '../use-battery-warranty-status';

export const BatteryWarrantyIconButton = (
  props: {
    icon?: SvgIconProps;
    root?: IconButtonProps;
  } = {}
) => {
  const { clickIcon, iconBtnColor, warrantyInfo } = useBatteryWarrantyStatus();
  const contextMenuItems = useBatteryContextMenuItems();
  const { icon = {}, root = {} } = props;

  return (
    warrantyInfo!.isAvailable &&
    contextMenuItems.length > 0 && (
      <IconButton
        color={iconBtnColor}
        id="batteryWarranty-iconButton"
        onClick={clickIcon}
        tooltipProps={{
          placement: 'top',
          title: warrantyInfo!.tooltipTitle,
          titleKey: warrantyInfo!.ddActionName,
        }}
        {...root}
      >
        <GppGoodIcon {...icon} />
      </IconButton>
    )
  );
};
