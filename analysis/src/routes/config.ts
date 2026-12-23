import { keyBy } from 'es-toolkit/array';

// 1. menu item reactive to
export interface RouteInfo {
  disabled?: boolean;
  id: RouteID;
  ignorePageEnterMetrics?: boolean;
  lock?: boolean;
  pageName?: string;
  path: string;
  subApp: null | SubAppName;
}

export let ROUTER_MAP: Record<string, RouteInfo>;
let ROUTER_PATH_MAP: Record<string, RouteInfo>;
const getPathsWithGlob = () => {
  const paths = [];
  for (const key in ROUTER_PATH_MAP) {
    if (key.includes('*')) {
      paths.push(ROUTER_PATH_MAP[key]);
    }
  }
  return paths;
};
let PATHS_WITH_GLOB: RouteInfo[];

export const retrieveRoute = (pathname: string) => {
  if (!ROUTER_PATH_MAP) return undefined;
  let route: RouteInfo | undefined = ROUTER_PATH_MAP[pathname];
  if (!route) {
    route = PATHS_WITH_GLOB.find((info) => {
      const path = info.path.replace('*', '');
      return pathname.startsWith(path);
    });
  }
  return route;
};

export const initializeRoutes = async (
  routes: RouteInfo[],
  {
    minigaming,
    supportHardwareScanV2,
  }: {
    minigaming: boolean;
    supportHardwareScanV2: boolean;
  }
) => {
  if (supportHardwareScanV2) {
    const hwscan = routes.find((r) => r.id === 'HardwareScan');
    if (hwscan) {
      hwscan.pageName = 'HardwareScan.Scan';
      hwscan.subApp = 'hardwarescanv2';
    }
    const history = routes.find((r) => r.id === 'HardwareScanResults');
    if (history) {
      history.path = '/hardware-scan-history';
      history.pageName = 'HardwareScan.History';
      history.subApp = 'hardwarescanv2';
    }
    const snapshot = routes.find((r) => r.id === 'Snapshot');
    if (snapshot) {
      snapshot.subApp = 'hardwarescanv2';
    }
  }

  if (minigaming) {
    const gaming = routes.find((r) => r.id === 'Gaming');
    if (gaming) {
      gaming.subApp = 'miniGaming';
    }
  }

  ROUTER_MAP = keyBy(routes, (item) => item.id);
  ROUTER_PATH_MAP = keyBy(routes, (item) => item.path);
  PATHS_WITH_GLOB = getPathsWithGlob();
};
