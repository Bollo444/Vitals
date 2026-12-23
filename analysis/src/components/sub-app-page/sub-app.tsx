import { GlobalContext } from '@contexts/global';
import { RegistryContext } from '@contexts/registry';
import { RouteContext } from '@contexts/route';
import { retrieveRoute } from '@routes/config';
import { Box, CircularProgress, Grid } from '@vantage/ampersand-ui';
import { forwardRef, Suspense, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';

import { useSubApp } from './use-sub-app';

export const SubApp = forwardRef<
  { updateActive: (val: boolean) => void },
  {
    name: SubAppName;
    withBack: boolean;
    withBreadcrumb: boolean;
    withMenu: boolean;
  }
>(function SubApp({ name, withBack, withBreadcrumb, withMenu }, ref) {
  const { active, appLoaded, isShadowMenu, position } = useSubApp({
    name,
    ref,
    withBack,
    withBreadcrumb,
    withMenu,
  });
  const location = useLocation();
  const route = retrieveRoute(location.pathname);
  const { buildinComponents } = useContext(RouteContext);
  const { subApps } = useContext(RegistryContext);
  const { hyp } = useContext(GlobalContext);

  if (subApps.find((subApp) => subApp.name === name)?.buildIn) {
    return (
      <Box
        sx={{
          display: active && appLoaded ? undefined : 'none',
          height: `calc(100vh - ${position.top}px)`,
          left: position.left,
          overflowY: 'auto',
          position: 'fixed',
          top: position.top,
          width: `calc(100vw - ${position.left}px)`,
        }}
      >
        <Box
          sx={(theme) => ({
            margin: '0 auto',
            maxWidth: theme.breakpoints.contentMaxWidth,
            mb: 3,
            pl: withMenu ? { lg: 29, xl: 33, xs: 0, xxl: 0 } : 0,
            pt: { lg: 8, xs: 0 },
          })}
        >
          <Box
            sx={{
              maxWidth: withMenu ? '800px' : undefined,
              mx: withMenu
                ? {
                    xs: 0,
                    xxl: 'auto',
                  }
                : 'auto',
            }}
          >
            <Suspense fallback={<></>}>
              {route && route.subApp === name
                ? buildinComponents[route.id]
                : null}
            </Suspense>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <>
      {active && !appLoaded && (
        <Grid
          container
          sx={{
            alignItems: 'center',
            height: '100%',
            justifyContent: 'center',
            pl: withMenu ? { lg: 29, xl: 33, xs: 0, xxl: 0 } : 0,
          }}
        >
          <CircularProgress size={120} thickness={2} />
        </Grid>
      )}
      {createPortal(
        <Box
          id={'sub-app-' + name}
          sx={(theme) => ({
            '> iframe': {
              minWidth: hyp['DisableMinWidth'] ? undefined : 600,
            },
            bottom: 0,
            left: 0,
            overflowX: 'auto',
            position: 'fixed',
            right: 0,
            top: 0,
            visibility: active ? undefined : 'hidden',
            zIndex: isShadowMenu ? theme.zIndex.navigation : 'auto',
          })}
        ></Box>,
        document.getElementById('sub-apps')!
      )}
    </>
  );
});
