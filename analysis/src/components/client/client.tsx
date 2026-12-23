import { JoinCompany } from '@components/join-company';
import { useInitSubApp } from '@hooks/useInitSubApp';
import { Dashboard } from '@pages/dashboard';
import { Preference } from '@pages/preference';
import { Grid, Stack } from '@vantage/ampersand-ui';
import React, { lazy, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { SubApps } from '../sub-apps';
import { useClient } from './use-client';

const Home = lazy(() => import('@pages/home'));
const Activation = lazy(() => import('@pages/activation'));

export const Client: React.FC = () => {
  useInitSubApp();
  const {
    isActivation,
    isDashboard,
    isHome,
    isJoinCompany,
    isPreference,
    OnMountSlot,
    routerReady,
  } = useClient();
  const ready = routerReady && !(isDashboard || isJoinCompany || isPreference);

  return (
    <>
      <Stack
        component={'main'}
        sx={(theme) => ({
          height: '100%',
          marginX: 'auto',
          maxWidth: theme.breakpoints.contentMaxWidth,
          width: '100%',
        })}
      >
        {isDashboard && (isHome ? <Home /> : <Dashboard />)}
        {isPreference && <Preference />}
        {isActivation && <Activation />}
        {isJoinCompany && <JoinCompany />}

        <Grid
          container
          sx={{
            display: ready ? undefined : 'none',
            flexGrow: 1,
          }}
        >
          <SubApps />
        </Grid>
      </Stack>
      {OnMountSlot ? (
        <ErrorBoundary fallback={null}>
          <Suspense>
            <OnMountSlot />
          </Suspense>
        </ErrorBoundary>
      ) : null}
    </>
  );
};
