import { APP_BAR_FIXED_HEIGHT } from '@components/app-bar/consts';
import { AppEventContext, type AppEventParent } from '@contexts/app-event';
import { useNavigate } from '@hooks/useNavigate';
import { Box, MenuList, Stack, Tabs, Typography } from '@vantage/ampersand-ui';
import { ROUTER_MAP } from '@routes/config';
import { useMaxQuery, useMinQuery } from '@vantage/core-hooks';
import { MenuItem, Tab } from '@widgets/index';
import { CategoryTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { useSubAppPageMenu } from './use-sub-app-page-menu';

interface SubAppPageMenuImplProps {
  activeMenu: ReturnType<typeof useSubAppPageMenu>['activeMenu'];
  secondaryMenu: NonNullable<
    ReturnType<typeof useSubAppPageMenu>['secondaryMenu']
  >;
}

const SubAppPageMenuImpl = ({
  activeMenu,
  secondaryMenu,
}: SubAppPageMenuImplProps) => {
  const lowerLG = useMaxQuery('lg');
  const lowerXL = useMaxQuery('xl');
  const upperXXL = useMinQuery('xxl');
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Stack
      component={'nav'}
      sx={{
        backgroundColor: 'background.default',
        left: upperXXL ? '320px' : 0,
        maxHeight: `calc(100vh - ${APP_BAR_FIXED_HEIGHT}px)`,
        position: upperXXL ? 'fixed' : lowerLG ? 'sticky' : 'absolute',
        top: upperXXL ? APP_BAR_FIXED_HEIGHT : 0,
        width: lowerLG ? 1 : 200,
        zIndex: 5,
      }}
    >
      {lowerLG ? (
        <>
          <CategoryTitle sx={{ pb: 2 }}>{t(secondaryMenu.label)}</CategoryTitle>
          <Tabs
            allowScrollButtonsMobile
            scrollButtons={true}
            value={activeMenu}
            variant="scrollable"
          >
            {secondaryMenu.child.map((item) => (
              <Tab
                data-dd-action-name={t(item.label, { lng: 'en' })}
                id={`${secondaryMenu.label}PageMenu-${item.id}`}
                key={item.id}
                label={t(item.label)}
                onClick={() => navigate(ROUTER_MAP[item.route!].path)}
                sx={{ fontWeight: 600, py: 1 }}
                value={item.id}
              />
            ))}
          </Tabs>
        </>
      ) : (
        <>
          <CategoryTitle sx={{ pb: 3 }}>{t(secondaryMenu.label)}</CategoryTitle>
          <MenuList
            sx={{
              flexShrink: 1,
              mr: lowerXL ? 4 : 8,
              overflowY: 'auto',
              width: 200,
            }}
          >
            {secondaryMenu.child.map((item) => (
              <MenuItem
                data-dd-action-name={t(item.label, { lng: 'en' })}
                id={`${secondaryMenu.label}PageMenu-${item.id}`}
                key={item.id}
                onClick={() => navigate(ROUTER_MAP[item.route!].path)}
                selected={activeMenu === item.id}
                sx={(theme) => ({
                  '@media (forced-colors: active)': {
                    ':focus-visible': {
                      outline: `2px solid ${theme.vars.palette.action.focusRing}`,
                    },
                  },
                  backgroundColor:
                    activeMenu === item.id ? 'primary.light' : undefined,
                  borderRadius: 1,
                  position: 'relative',
                  px: 3,
                  py: 1.5,
                })}
              >
                {activeMenu === item.id && (
                  <Box
                    sx={{
                      '@media (forced-colors: active)': {
                        backgroundColor: 'Canvas',
                        borderLeft: '1px solid Highlight',
                      },
                      backgroundColor: 'primary.main',
                      borderBottomLeftRadius: '4px',
                      borderTopLeftRadius: '4px',
                      height: 1,
                      left: 0,
                      position: 'absolute',
                      width: 4,
                    }}
                  ></Box>
                )}
                {activeMenu === item.id
                  ? item.icon?.selected && (
                      <item.icon.selected
                        color="primary"
                        sx={{
                          '@media (forced-colors: active)': {
                            color: 'inherit',
                          },
                          mr: 2,
                        }}
                      />
                    )
                  : item.icon?.default && <item.icon.default sx={{ mr: 2 }} />}
                <Typography
                  sx={{
                    '@media (forced-colors: active)': {
                      color: 'inherit',
                    },
                    color: activeMenu === item.id ? 'primary.main' : undefined,
                    textWrap: 'wrap',
                  }}
                  variant="mediumBody"
                >
                  {t(item.label)}
                </Typography>
              </MenuItem>
            ))}
          </MenuList>
        </>
      )}
    </Stack>
  );
};

export const SubAppPageMenu = () => {
  const { activeMenu, secondaryMenu } = useSubAppPageMenu();

  if (!secondaryMenu) return null;

  return (
    <AppEventContext.Provider
      value={{
        parent: secondaryMenu.id as AppEventParent,
      }}
    >
      <SubAppPageMenuImpl
        activeMenu={activeMenu}
        secondaryMenu={secondaryMenu}
      />
    </AppEventContext.Provider>
  );
};
