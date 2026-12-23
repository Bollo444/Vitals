import { withAppEventContext } from '@components/app-event/event-context';
import { ArrowBack } from '@mui/icons-material';
import { CakeThemeProvider } from '@providers/cake-theme-provider';
import { Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { Breadcrumbs } from '@widgets/breadcrumbs/breadcrumbs';
import { InternalLink, Tooltip } from '@widgets/index';
import { capitalize } from 'es-toolkit/compat';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { SubApp } from './sub-app';
import { SubAppPageMenu } from './sub-app-page-menu';
import { useHeader, useSubAppPage, useTopTier } from './use-sub-app-page';

const HeaderImpl = ({
  rootRouteId,
  showBack,
}: {
  rootRouteId: RouteID;
  showBack: boolean;
}) => {
  const { t } = useTranslation();
  const { back, headerInfo, pathname, root, routeId, title } =
    useHeader(rootRouteId);

  return (
    <Grid
      container
      rowSpacing={1}
      sx={{ backgroundColor: 'background.default', mb: 3, p: 2, zIndex: 5 }}
    >
      <Grid>
        {showBack && (
          <InternalLink
            aria-label={t('back')}
            href="#"
            id={`${headerInfo.rootId}Back-Button`}
            navigateTo={-1}
            sx={{ display: 'block' }}
            to=""
          >
            <Stack
              direction="row"
              sx={{ alignItems: 'center', gap: 1, width: '100%' }}
            >
              <ArrowBack />
              <Typography variant="mediumSubject">{back}</Typography>
            </Stack>
          </InternalLink>
        )}
      </Grid>
      <Grid size={12}>
        <Breadcrumbs
          aria-label={title}
          sx={{
            '& .MuiBreadcrumbs-ol': {
              '& .MuiBreadcrumbs-li': {
                ':nth-child(1)': {
                  flexShrink: 0,
                },
                flexGrow: 0,
                overflow: 'hidden',
              },
              display: 'flex',
              flexWrap: 'nowrap',
            },
          }}
        >
          <InternalLink
            id={`${headerInfo.rootId}-Breadcrumb`}
            sx={(theme) => ({
              color: !root ? theme.vars.palette.primary.main : undefined,
              flexShrink: 1,
              fontWeight: !root ? 'normal' : undefined,
            })}
            to={headerInfo.rootPath}
            variant="mediumSubject"
          >
            {headerInfo.rootTitle}
          </InternalLink>
          {!root && (
            <Tooltip title={title}>
              <InternalLink
                id={`${headerInfo.rootId}${capitalize(routeId)}-Breadcrumb`}
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                to={pathname}
                variant="mediumSubject"
              >
                {title}
              </InternalLink>
            </Tooltip>
          )}
        </Breadcrumbs>
      </Grid>
    </Grid>
  );
};

const Header = withAppEventContext(HeaderImpl, {
  parent: 'SubAppPage',
});

const TopTier = ({
  name,
  rootRouteId,
}: {
  name: string;
  rootRouteId: RouteID;
}) => {
  const { Content } = useTopTier(name);
  return Content ? <Content name={name} rootRouteId={rootRouteId} /> : <></>;
};

export const SubAppPage = forwardRef<
  {
    updateActive: (val: boolean) => void;
  },
  { apps: SubAppName[]; name: string }
>(function SubAppPage({ apps, name }, ref) {
  const {
    childRefs,
    rootRouteId,
    show,
    showBack,
    showHeader,
    showMenu,
    showTopTier,
  } = useSubAppPage({
    apps,
    name,
    ref,
  });

  return (
    <CakeThemeProvider>
      <Stack
        sx={{
          display: show ? undefined : 'none',
          flexGrow: 1,
          position: 'relative',
          width: '100%',
        }}
      >
        {showMenu && <SubAppPageMenu />}
        {showHeader && <Header rootRouteId={rootRouteId!} showBack={showBack} />}
        {showTopTier && <TopTier name={name} rootRouteId={rootRouteId!} />}
        <>
          {apps.map((app, idx) => (
            <SubApp
              key={app}
              name={app}
              ref={(el) => (childRefs.current[idx] = el)}
              withBack={showBack}
              withBreadcrumb={showHeader}
              withMenu={showMenu}
            ></SubApp>
          ))}
        </>
      </Stack>
    </CakeThemeProvider>
  );
});
