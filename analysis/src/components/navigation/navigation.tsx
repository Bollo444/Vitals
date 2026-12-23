import { useNavExpand } from '@components/app-bar/use-app-bar';
import { Logo } from '@components/logo/logo';
import { useBlurBackgroundEnabled } from '@hooks/useBlurBackground';
import {
  Box,
  Divider,
  MenuList,
  Paper,
  Typography,
} from '@vantage/ampersand-ui';
import ListSubheader from '@vantage/ampersand-ui/ListSubheader';
import { useBetweenQuery, useMinQuery } from '@vantage/core-hooks';
import { InteractiveAwayListener } from '@widgets/interactive-away-listener/interactive-away-listener';
import React from 'react';
import { createPortal } from 'react-dom';

import { withAppEventContext } from '../app-event/event-context';
import { useItemLoadStatus } from '../app-event/use-send-app-event';
import { MENU_EXPANDED_WIDTH, MENU_FIEXED_WIDTH } from './consts';
import { ExpandButton } from './expand-button';
import { NavigationLayerPathContext } from './navigation-layer-path';
import { NavigationMenuItem } from './navigation-menu-item';
import { useNavigation } from './use-navigation';

export const NavigationImp: React.FC = () => {
  const {
    currentMenuID,
    elevation,
    expandButton,
    firstMenuItemActionRef,
    layerPathMap,
    menu,
    navExpanded,
    navItemRefs,
    onInteractiveAway,
    onMenuClick,
    vantageProIndex,
  } = useNavigation();
  const xsToxl = useBetweenQuery('xs', 'xl');
  const xsTosm = useBetweenQuery('xs', 'sm');
  const isBlurBackground = useBlurBackgroundEnabled();

  useItemLoadStatus(
    'f',
    undefined,
    () => ({
      state: navExpanded ? 'big' : 'small',
    }),
    true
  );

  const containerPaddingX = xsToxl && !navExpanded ? 0 : 1.5;
  const { expanded, onExpandedClick } = useNavExpand();
  const upperXL = useMinQuery('xl');

  return (
    <NavigationLayerPathContext.Provider value={layerPathMap}>
      <Box
        aria-hidden="true"
        sx={
          navExpanded
            ? { width: upperXL ? MENU_EXPANDED_WIDTH : MENU_FIEXED_WIDTH }
            : {}
        }
      ></Box>
      <InteractiveAwayListener onInteractiveAway={onInteractiveAway}>
        <Paper
          component={'nav'}
          elevation={elevation}
          id="navigation"
          square
          sx={(theme) => ({
            ...theme.applyStyles('dark', {
              borderColor: theme.vars.palette.stroke.border,
            }),
            backgroundColor:
              isBlurBackground && !(navExpanded && xsToxl)
                ? 'transparent'
                : 'background.paper',
            borderRight: '1px solid transparent',
            bottom: 0,
            boxShadow: elevation === 0 ? 'none' : undefined,
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 0,
            flexShrink: 0,
            left: 0,
            position: !navExpanded ? 'relative' : 'absolute',
            py: 2,
            top: 0,
            visibility: !navExpanded && xsTosm ? 'hidden' : 'visible',
            width: navExpanded
              ? MENU_EXPANDED_WIDTH
              : xsTosm
                ? 0
                : MENU_FIEXED_WIDTH,
            zIndex: 'navigation',
          })}
        >
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              flexShrink: 0,
              justifyContent: navExpanded ? 'flex-start' : 'center',
              mb: 3,
              minHeight: '45px',
              mt: '10px',
              px: containerPaddingX,
            }}
          >
            <Box
              component={'figure'}
              sx={{
                borderRadius: 2,
                ml: 1,
                mr: navExpanded ? 2 : 2,
                my: 0,
                overflow: 'hidden',
              }}
            >
              <Logo sx={{ fontSize: 32 }} />
            </Box>

            <Box>
              <Typography
                component={'h1'}
                sx={{
                  display: navExpanded ? 'block' : 'none',
                  fontWeight: 400,
                }}
                variant="h5"
              >
                Lenovo
              </Typography>
              <Typography
                component={'h1'}
                sx={{
                  display: navExpanded ? 'block' : 'none',
                  mt: '-6px',
                }}
                variant="h5"
              >
                Vantage
              </Typography>
            </Box>
          </Box>
          <MenuList
            disablePadding={true}
            sx={{
              flexShrink: 1,
              height: '100%',
              overflowX: 'hidden',
              overflowY: 'auto',
              px: 1.5,
            }}
          >
            {menu.map((m, index) => [
              vantageProIndex === index && (
                <ListSubheader
                  disableGutters
                  disableSticky
                  key="vantage-pro-subheader"
                  role="group"
                  sx={{
                    backgroundColor: 'transparent',
                    lineHeight: 'inherit',
                    px: 0,
                  }}
                >
                  <Typography
                    className={navExpanded ? '' : 'hidden'}
                    component="p"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      ml: 1,
                      mt: 4,
                    }}
                    variant="regularHelper"
                  >
                    VANTAGE PRO
                  </Typography>
                  <Divider
                    className={navExpanded ? 'hidden' : ''}
                    sx={{ borderColor: 'stroke.border', my: 2, width: 56 }}
                  />
                </ListSubheader>
              ),
              <NavigationMenuItem
                currentMenuID={currentMenuID}
                firstMenuItemActionRef={firstMenuItemActionRef}
                index={index}
                key={m.id}
                m={m}
                navExpanded={navExpanded}
                navItemRefs={navItemRefs}
                onMenuClick={onMenuClick}
              />,
            ])}
          </MenuList>
          <>
            {expandButton.type === 'fixed' && (
              <ExpandButton
                expanded={expanded}
                onExpandedClick={onExpandedClick}
                sx={{
                  position: 'absolute',
                  right: 8,
                }}
              />
            )}
            {expandButton.type === 'portal' &&
              createPortal(
                <ExpandButton
                  expanded={expanded}
                  onExpandedClick={onExpandedClick}
                  sx={{
                    ml:
                      expanded && !upperXL
                        ? `${MENU_EXPANDED_WIDTH - MENU_FIEXED_WIDTH}px`
                        : 0,
                    p: 2,
                  }}
                />,
                expandButton.target!
              )}
          </>
        </Paper>
      </InteractiveAwayListener>
    </NavigationLayerPathContext.Provider>
  );
};

export const Navigation = withAppEventContext(NavigationImp, {
  parent: 'navbar',
});
