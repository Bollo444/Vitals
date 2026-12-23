import { GlobalContext } from '@contexts/global';
import { RegistryContext } from '@contexts/registry';
import { RouteContext } from '@contexts/route';
import { getLocationState, useNavigate } from '@hooks/useNavigate';
import { useSegment } from '@hooks/useSegment';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { SubAppInfoSet } from '@lenovo/micro-frontends-iframe/container-app/sub-app-info';
import { retrieveRoute, ROUTER_MAP } from '@routes/config';
import { groupBy } from 'es-toolkit/array';
import { toPairs, values } from 'es-toolkit/compat';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router';

const useSubApps = () => {
  const { hyp } = useContext(GlobalContext);
  const { subApps } = useContext(RegistryContext);
  const { ready: routerReady, routes } = useContext(RouteContext);
  const pageRefs = useRef<
    Record<
      string,
      null | {
        updateActive: (val: boolean) => void;
      }
    >
  >({});
  const location = useLocation();
  const lastActivePage = useRef('');
  const lastSubApp = useRef<null | SubAppName>(null);
  const { segment } = useSegment();

  const apps = useMemo(() => {
    const subAppRoutes = groupBy(
      values(ROUTER_MAP).filter((t) => t.subApp),
      (item) => item.subApp as SubAppName
    );
    return routerReady
      ? subApps.filter((t) => {
          return subAppRoutes[t.name]?.some((t) => !t.disabled);
        })
      : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routerReady, subApps, routes]);

  const pages = useMemo(() => {
    return toPairs(groupBy(apps, (item) => item.page)).map(([k, v]) => ({
      apps: v.map((i) => i.name),
      name: k,
      routes: v.reduce(
        (result, i) => result.concat(i.nominalRoutes),
        [] as string[]
      ),
    }));
  }, [apps]);

  useLayoutEffect(() => {
    container.initSubAppList(
      apps.map((i) => ({
        ...i,
        isAvailable: true,
        isFullWindow: false,
        permissions: (
          hyp['SubAppPermissions'] as Record<
            SubAppName,
            {
              download: boolean;
            }
          >
        )?.[i.name],
        url: i.url.replace(/https:\/\/.*?\//, window.location.origin + '/'),
      }))
    );
    container.setSubAppInfoList(SubAppInfoSet.routeData, {
      segment: segment,
    });
    container.setSubAppInfo('productivity', SubAppInfoSet.routeData, {
      isSmartPerformanceEnabled: !ROUTER_MAP['LenovoSmartPerformance'].disabled,
      segment: segment,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apps, segment]);

  const navigate = useNavigate();

  useEffect(() => {
    if (!routerReady) return;
    const route = retrieveRoute(location.pathname);
    if (route) {
      if (route.subApp) {
        const idx = pages.findIndex((p) =>
          p.routes.some((r) => {
            if (r === location.pathname) return true;
            if (r.includes('*'))
              return location.pathname.startsWith(r.replace('*', ''));
            return false;
          })
        );
        if (idx === -1) {
          navigate('/', {
            replace: true,
          });
          return;
        }

        const state = getLocationState();
        if (route.disabled && state?.fromSubApp !== route.subApp) {
          if (!lastActivePage.current) {
            navigate('/', {
              replace: true,
            });
          }
          return;
        }

        container.setSubAppInfo(route.subApp, SubAppInfoSet.navigationState, {
          hash: state?.hash ?? '',
          search: state?.search ?? '',
        });

        if (!subApps.find((subApp) => subApp.name === route.subApp)?.buildIn) {
          container.navigateInSubAppWithState(route.subApp, location);
        }

        if (lastSubApp.current !== route.subApp) {
          pageRefs.current[lastActivePage.current]?.updateActive(false);
          lastActivePage.current = pages[idx].name;
          lastSubApp.current = route.subApp;
          pageRefs.current[lastActivePage.current]?.updateActive(true);
        }
      } else {
        pageRefs.current[lastActivePage.current]?.updateActive(false);
        lastActivePage.current = '';
        lastSubApp.current = null;
      }
    }
  }, [apps, location, navigate, pages, routerReady, subApps]);

  return { pageRefs, pages };
};

export { useSubApps };
