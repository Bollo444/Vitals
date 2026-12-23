import { Badge, Box, SxProps, Theme, Typography } from '@vantage/ampersand-ui';

import { useMenuItemPromotion } from './use-menu-promotion';
import { useMenuIcon } from './use-nav-item';

export interface NavItemProps {
  activeIcon?: React.ReactNode;
  defaultIcon?: React.ReactNode;
  iconStyle?: SxProps<Theme>;
  label: string;
  menuId: MenuID;
  textStyle?: SxProps<Theme>;
}

export const NavItem = ({
  activeIcon,
  defaultIcon,
  iconStyle,
  label,
  menuId,
  textStyle,
}: NavItemProps) => {
  const { isActive } = useMenuIcon({ menuId });
  const hasIcons = activeIcon && defaultIcon;
  const { promotionContent, showPromotion } = useMenuItemPromotion(menuId);

  return (
    <>
      <Badge
        badgeContent={promotionContent}
        color="error"
        invisible={!showPromotion}
        sx={{
          '.AmpBadge-badge': {
            '&::before': {
              display: 'none',
            },
            left: '50%',
            right: 'auto',
            top: -4,
            transform: 'translateX(-50%)',
          },
          '.AmpBadge-dot': {
            borderRadius: '50%',
            height: 9,
            right: 16,
            top: 10,
            transform: 'translateX(60%)',
            width: 9,
          },
        }}
        variant={promotionContent ? 'label' : 'dot'}
      >
        <Box sx={iconStyle}>
          {hasIcons && (isActive ? activeIcon : defaultIcon)}
        </Box>
      </Badge>
      <Typography
        sx={[
          ...(Array.isArray(textStyle)
            ? textStyle
            : textStyle
              ? [textStyle]
              : []),
          (theme) => ({
            '@media (forced-colors: active)': {
              color: 'inherit',
            },
            color:
              isActive && hasIcons
                ? theme.vars.palette.primary.main
                : undefined,
            fontWeight: isActive ? '700' : '500',
            textWrap: 'pretty',
          }),
        ]}
        variant="regularBody"
      >
        {label}
      </Typography>
    </>
  );
};
