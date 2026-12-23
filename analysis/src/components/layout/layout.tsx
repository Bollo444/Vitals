import { LoginContext } from '@contexts/lenovo-id';
import { useBlurBackgroundEnabled } from '@hooks/useBlurBackground';
import { useLogin } from '@hooks/useLogin';
import { BetaFeaturesProvider } from '@providers/beta-features-provider';
import { IAPServicesProvider } from '@providers/ iap-services-provider';
import { GlobalStyles, Grid, Stack } from '@vantage/ampersand-ui';
import Toolbar from '@vantage/ampersand-ui/Toolbar';
import React, { lazy, ReactNode } from 'react';

import { useLayout } from './use-layout';

const LazyTelemetry = lazy(
  () => import('@components/lazy-telemetry/lazy-telemetry')
);

export const Layout: React.FC<{
  content: ReactNode;
  left: ReactNode;
  overlay: ReactNode;
  reminder: ReactNode;
  top: ReactNode;
}> = ({ content, left, overlay, reminder, top }) => {
  useLayout();
  const login = useLogin();
  const isBlurBackground = useBlurBackgroundEnabled();

  return (
    <LoginContext.Provider value={login}>
      <IAPServicesProvider>
        <BetaFeaturesProvider>
          <LazyTelemetry />
          {isBlurBackground ? (
            <GlobalStyles
              styles={{ body: { backgroundColor: 'transparent' } }}
            />
          ) : null}
          <Stack
            sx={{
              backgroundColor: isBlurBackground
                ? 'transparent'
                : 'background.default',
              height: '100vh',
            }}
          >
            {overlay}
            {reminder}
            <Stack
              sx={{
                flex: 1,
                flexDirection: 'row',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {left}
              <Stack
                id="content"
                sx={{
                  flex: 1,
                  height: '100%',
                  width: '100%',
                }}
              >
                {top}
                <Toolbar
                  aria-hidden="true"
                  sx={{
                    displayPrint: 'none',
                    flexShrink: 0,
                    height: 80,
                  }}
                ></Toolbar>
                <Grid sx={{ flex: 1, overflow: 'auto' }}>{content}</Grid>
              </Stack>
            </Stack>
          </Stack>
        </BetaFeaturesProvider>
      </IAPServicesProvider>
    </LoginContext.Provider>
  );
};

export default React.memo(Layout);
