import { useTooltipControl } from '@hooks/useTooltipControl';
import { Box, ButtonBaseActions } from '@vantage/ampersand-ui';
import { MenuItem, Tooltip } from '@widgets/index';
import { useMemoizedFn } from 'ahooks';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { NavItem } from './nav-item';
import { MenuInfo } from './navigation-config';
import { useMenuItemPromotion } from './use-menu-promotion';

export const NavigationMenuItem: React.FC<{
  currentMenuID: '' | MenuID;
  firstMenuItemActionRef: React.RefObject<ButtonBaseActions>;
  index: number;
  m: MenuInfo;
  navExpanded: boolean;
  navItemRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  onMenuClick: (item: MenuInfo) => void;
}> = ({
  currentMenuID,
  firstMenuItemActionRef,
  index,
  m,
  navExpanded,
  navItemRefs,
  onMenuClick,
}) => {
  const { t } = useTranslation();
  const { promotionContent, showPromotion } = useMenuItemPromotion(m.id);
  const { handleClose, handleOpen, open } = useTooltipControl({
    disabled: navExpanded,
  });
  const tooltipDismissed = useRef(false);

  const allowTooltip = () => {
    tooltipDismissed.current = false;
  };
  const handleTooltipOpen = useMemoizedFn(() => {
    if (!navExpanded && !tooltipDismissed.current) {
      handleOpen();
    }
  });

  const ariaLabel = showPromotion
    ? `${t(m.label)} ${promotionContent || t('new')}`
    : t(m.label);

  return (
    <Tooltip
      disableFocusListener={navExpanded}
      disableHoverListener={navExpanded}
      disableTouchListener={navExpanded}
      onClose={handleClose}
      onOpen={handleTooltipOpen}
      open={!navExpanded && open}
      placement="right"
      title={t(m.label)}
    >
      <MenuItem
        action={index === 0 ? firstMenuItemActionRef : undefined}
        aria-label={ariaLabel}
        data-dd-action-name={t(m.label, { lng: 'en' })}
        id={`leftNavigation-${m.id}`}
        onBlur={allowTooltip}
        onClick={() => {
          tooltipDismissed.current = true;
          handleClose();
          onMenuClick(m);
        }}
        onMouseLeave={allowTooltip}
        onTouchStart={allowTooltip}
        ref={(r) => (navItemRefs.current[index] = r as unknown as HTMLElement)}
        selected={currentMenuID === m.id}
        sx={[
          {
            '& .AmpMenuItem-selectedIcon': {
              display: 'none',
            },
          },
          (theme) => ({
            borderRadius: 3,
            display: 'flex',
            flexShrink: 0,
            mb: 1,
            p: 0,
            position: 'relative',
            ...(!navExpanded && {
              maxWidth: 56,
              minWidth: 56,
              width: '100%',
            }),
            '@media (forced-colors: active)': {
              ':focus-visible': {
                outline: `2px solid ${theme.vars.palette.action.focusRing}`,
              },
            },
          }),
          currentMenuID === m.id
            ? (theme) => ({
                backgroundColor: 'primary.light',
                ...theme.applyStyles('dark', {
                  backgroundColor: `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.hoverOpacity})`, //TODO
                }),
              })
            : {},
        ]}
      >
        {currentMenuID === m.id && (
          <Box
            sx={(theme) => ({
              '@media (forced-colors: active)': {
                backgroundColor: 'Canvas',
                borderLeft: '1px solid Highlight',
              },
              backgroundColor: theme.vars.palette.primary.main,
              borderRadius: '12px',
              height: 32,
              position: 'absolute',
              width: 4,
            })}
          ></Box>
        )}
        <NavItem
          activeIcon={
            m.icon ? (
              <m.icon.selected
                sx={(theme) => ({
                  '@media (forced-colors: active)': {
                    color: 'inherit',
                  },
                  color: theme.vars.palette.primary.main,
                })}
              />
            ) : undefined
          }
          defaultIcon={m.icon ? <m.icon.default /> : undefined}
          iconStyle={{
            alignItems: 'center',
            display: 'flex',
            height: 48,
            justifyContent: 'center',
            width: 56,
          }}
          label={t(m.label)}
          menuId={m.id}
          textStyle={{
            height: navExpanded ? 'auto' : 48,
            visibility: navExpanded ? 'visible' : 'hidden',
          }}
        />
      </MenuItem>
    </Tooltip>
  );
};
