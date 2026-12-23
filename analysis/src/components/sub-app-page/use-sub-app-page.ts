import { getLocationState, useNavigationHistory } from '@hooks/useNavigate';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import CleaningServicesOutlined from '@mui/icons-material/CleaningServicesOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import HomeRepairServiceOutlinedIcon from '@mui/icons-material/HomeRepairServiceOutlined';
import KeyboardAltOutlinedIcon from '@mui/icons-material/KeyboardAltOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import WallpaperOutlinedIcon from '@mui/icons-material/WallpaperOutlined';
import WifiOutlinedIcon from '@mui/icons-material/WifiOutlined';
import { retrieveRoute, ROUTER_MAP } from '@routes/config';
import { SvgIcon } from '@vantage/ampersand-ui';
import { useMemoizedFn, useMount } from 'ahooks';
import {
  Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { pagesInfo } from './page';
import { Utilities } from './utilities';

export interface SubAppInfoMapInfo {
  canBack: (props: Partial<Location>) => boolean;
  displayName: string;
  featureId?: string;
  icon: typeof SvgIcon;
  id: string;
  url?: string;
}

export const useHeader = (rootRouteId: RouteID) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const routeId = retrieveRoute(pathname)?.id ?? rootRouteId;
  const headerInfo = {
    rootId: rootRouteId,
    rootPath: ROUTER_MAP[rootRouteId!].path,
    rootTitle: t(`menu.${rootRouteId.toLowerCase()}`),
  };
  const root = routeId === headerInfo.rootId;

  const back = t('back');
  const title = t(
    subAppInfoMap.find((i) => i.id === ROUTER_MAP[routeId].subApp)
      ?.displayName ?? ''
  );

  return {
    back,
    headerInfo,
    pathname,
    root,
    routeId,
    title,
  };
};

export const subAppInfoMap: SubAppInfoMapInfo[] = [
  {
    canBack: () => false,
    displayName: 'menu.memorycleaner',
    icon: CleaningServicesOutlined,
    id: 'memorycleaner',
  },
  {
    canBack: ({ search }: Partial<Location>) => {
      const searchParams = new URLSearchParams(search);
      const paramValue = searchParams.get('source');
      return ['modes', 'security', 'subapp'].includes(paramValue!);
    },
    displayName: 'network.title',
    icon: WifiOutlinedIcon,
    id: 'network',
  },
  {
    canBack: () => false,
    displayName: 'menu.smartMeeting',
    featureId: '__smartmute',
    icon: SmartToyOutlinedIcon,
    id: 'rainbow',
    url: '/device/device-settings/audio?smart-meeting=1&unlock=__smartmute',
  },
  {
    canBack: () => false,
    displayName: 'menu.osd',
    featureId: 'OSD',
    icon: KeyboardAltOutlinedIcon,
    id: 'osd',
    url: '/osd',
  },
  {
    canBack: () => false,
    displayName: 'menu.wallpaper',
    featureId: 'Wallpaper',
    icon: WallpaperOutlinedIcon,
    id: 'wallpaper',
    url: '/wallpaper',
  },
  {
    canBack: () => false,
    displayName: 'menu.fileCleaner',
    featureId: 'FileCleaner',
    icon: DeleteOutlineOutlinedIcon,
    id: 'filecleaner',
    url: '/filecleaner',
  },
  {
    canBack: () => false,
    displayName: 'menu.deviceProtection',
    featureId: 'DeviceProtection',
    icon: HomeRepairServiceOutlinedIcon,
    id: 'workflow',
    url: '/workflow',
  },
  {
    canBack: () => false,
    displayName: 'menu.startupBoost',
    featureId: 'StartupBoost',
    icon: RocketLaunchOutlinedIcon,
    id: 'startupboost',
    url: '/startupboost',
  },
  {
    canBack: () => false,
    displayName: 'menu.joinCompany',
    featureId: 'JoinCompany',
    icon: DeleteOutlineOutlinedIcon,
    id: 'joincompany',
    url: '/joincompany',
  },
];

const pageInfo = [
  {
    name: 'settings',
    subMenu: true,
    topTier: null,
  },
  {
    name: 'utilities',
    subMenu: false,
    topTier: Utilities,
  },
];

export const useTopTier = (name: string) => ({
  Content: pageInfo.find((t) => t.name === name)?.topTier,
});

export const useSubAppPage = ({
  apps,
  name,
  ref,
}: {
  apps: SubAppName[];
  name: string;
  ref: Ref<{ updateActive: (val: boolean) => void }>;
}) => {
  const childRefs = useRef<(null | { updateActive: (val: boolean) => void })[]>(
    []
  );
  const [activeIndex, setActiveIndex] = useState(-1);
  const { pathname, search: locationSearch } = useLocation();
  const rootRouteId = pagesInfo.find((t) => t.name === name)?.routeId;
  const [showHeader, updateShowHeader] = useState(false);
  const [showTopTier, updateShowTopTier] = useState(false);
  const rootPath = rootRouteId ? ROUTER_MAP[rootRouteId!].path : undefined;
  const [showBack, setShowBack] = useState(false);
  const search = (locationSearch || getLocationState()?.search) ?? '';
  const history = useNavigationHistory();
  const show = showTopTier || activeIndex !== -1;

  const needShowMenu = useCallback(
    () => pageInfo.find((t) => t.name === name)?.subMenu ?? false,
    [name]
  );

  const showMenu = useMemo(() => {
    const subAppName = retrieveRoute(pathname)?.subApp;
    if (!(subAppName && apps.includes(subAppName))) return false;
    return needShowMenu();
  }, [apps, needShowMenu, pathname]);

  const updateActive = (val: boolean) => {
    const lastActive = activeIndex;
    if (val) {
      const subAppName = retrieveRoute(pathname)?.subApp;
      if (subAppName) {
        const idx = apps.findIndex((t) => t === subAppName);
        childRefs.current[lastActive]?.updateActive(false);
        childRefs.current[idx]?.updateActive(true);
        setActiveIndex(idx);

        setShowBack(
          (history().length > 1 &&
            subAppInfoMap
              .find((t) => t.id === subAppName)
              ?.canBack({ search })) ??
            false
        );
        return;
      }
    }
    childRefs.current[lastActive]?.updateActive(false);
    setActiveIndex(-1);
  };

  useEffect(() => {
    if (!rootPath) return;

    const app = retrieveRoute(pathname)?.subApp;
    const inCurrentPage = apps.includes(app!);
    const inRoot = pathname === rootPath;
    /* eslint-disable react-hooks/set-state-in-effect -- sync header/back/topTier to route */
    updateShowHeader(inRoot ? true : inCurrentPage);
    setShowBack(inRoot ? false : showBack);
    updateShowTopTier(inRoot);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [apps, pathname, rootPath, search, showBack]);

  useImperativeHandle(ref, () => ({
    updateActive,
  }));

  const applySubAppStyle = useMemoizedFn((appName: SubAppName) => {
    container.setStyleInSubApp(appName, {
      mediaQuery: {
        '(width >= 0px) and (width < 868px)': {
          '--vantage-subapp-max-width': '520px',
          '--vantage-subapp-spacing-left': '0px',
          '--vantage-subapp-spacing-top': '0px',
          'padding-left': '0px',
        },
        '(width >= 868px) and (width < 1024px)': {
          '--vantage-subapp-max-width': '672px',
          '--vantage-subapp-spacing-left': '0px',
          '--vantage-subapp-spacing-top': '0px',
          'padding-left': '0px',
        },
        '(width >= 1024px) and (width < 1440px)': {
          '--vantage-subapp-max-width': '960px',
          '--vantage-subapp-spacing-left': showMenu ? '232px' : '0px',
          '--vantage-subapp-spacing-top': showMenu ? '64px' : '0px',
          'padding-left': showMenu ? '232px' : '0px',
        },
        '(width >= 1440px) and (width < 2560px)': {
          '--vantage-subapp-max-width': '1152px',
          '--vantage-subapp-spacing-left': showMenu ? '264px' : '0px',
          '--vantage-subapp-spacing-top': showMenu ? '64px' : '0px',
          'padding-left': showMenu ? '264px' : '0px',
        },
        '(width >= 2560px)': {
          '--vantage-subapp-max-width': '1440px',
          '--vantage-subapp-spacing-left': '0px',
          '--vantage-subapp-spacing-top': '64px',
          'padding-left': '0px',
        },
      },
    });
  });

  useEffect(() => {
    if (activeIndex < 0) return;
    const appName = apps[activeIndex];
    if (appName) applySubAppStyle(appName);
  }, [activeIndex, apps, applySubAppStyle, showMenu]);

  useMount(() => {
    container.addReceiver((appMessage: AppMessage) => {
      const appName = appMessage.appName as SubAppName;
      if (appMessage.messageType === 'isLoaded' && apps.includes(appName)) {
        applySubAppStyle(appName);
      }
    });
  });

  return {
    apps,
    childRefs,
    rootRouteId,
    show,
    showBack,
    showHeader,
    showMenu,
    showTopTier,
  };
};
