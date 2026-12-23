import { MenuOpen } from '@mui/icons-material';
import { type SxProps, type Theme } from '@vantage/ampersand-ui';
import { IconButton } from '@widgets/index';

export const ExpandButton = ({
  expanded,
  onExpandedClick,
  sx,
}: {
  expanded: boolean;
  onExpandedClick: () => void;
  sx: SxProps<Theme>;
}) => (
  <IconButton
    aria-controls="navigation"
    aria-expanded={expanded}
    id="appBar-menuOpen"
    metricsProps={{ v: expanded }}
    onClick={onExpandedClick}
    size="large"
    sx={{
      color: 'textIcon.primary',
      ...sx,
    }}
    tooltipProps={{
      titleKey: `a11y.appBar.${expanded ? 'collapse' : 'expand'}Menu`,
    }}
  >
    <MenuOpen
      sx={{
        transform: `rotate(${expanded ? '0deg' : '180deg'})`,
      }}
    ></MenuOpen>
  </IconButton>
);
