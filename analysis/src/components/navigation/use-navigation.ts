import { useItemInViewport } from '@components/app-event/use-send-app-event';
import { GlobalContext } from '@contexts/global';
import { NavigationContext } from '@contexts/navigation';
import { RouteContext } from '@contexts/route';
import { TutorialContext } from '@contexts/tutorial';
import { useModernPreloadCapability } from '@guards/use-modernpreload-capability';
import { usePartsCapability } from '@guards/use-parts-capability';
import { useBlurBackgroundEnabled } from '@hooks/useBlurBackground';
import { useDarkMode } from '@hooks/useDarkMode';
import { useNavigate } from '@hooks/useNavigate';
import { retrieveRoute, ROUTER_MAP } from '@routes/config';
import { ButtonBaseActions } from '@vantage/ampersand-ui';
import { useBetweenQuery, useMaxQuery } from '@vantage/core-hooks';
import {
  useCreation,
  useLatest,
  useMemoizedFn,
  useUpdate,
  useUpdateEffect,
} from 'ahooks';
import { debounce } from 'es-toolkit/function';
import { cloneDeep } from 'es-toolkit/object';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { MenuInfo } from './navigation-config';
import { useMenuPromotion } from './use-menu-promotion';
export type TriggerType = 'keyboard' | 'mouse' | 'touch';

const filterDisabledChild = (layer: MenuInfo[]) => {
  return layer.filter((item) => {
    if (
      !item.child.length &&
      item.route &&
      ROUTER_MAP[item.route] &&
      ROUTER_MAP[item.route].disabled !== false
    ) {
      return false;
    }
    if (item.child.length) {
      item.child = filterDisabledChild(item.child);
      if (item.child.length === 0) {
        return false;
      }
    }
    return true;
  });
};

export const useNavigation = () => {
  const navigate = useNavigate();
  const firstMenuItemActionRef = useRef<ButtonBaseActions>(null);
  const { hyp, info } = useContext(GlobalContext);
  const { routes } = useContext(RouteContext);
  const navigation = useContext(NavigationContext);
  const { action: tutorialAction } = useContext(TutorialContext);

  const { handleMenuPromotionClick } = useMenuPromotion();

  const [currentMenuID, setCurrentMenuID] = useState<'' | MenuID>('Home');
  const { isAvailable: modernPreloadAvailable } = useModernPreloadCapability();
  const { partsAvailable } = usePartsCapability();
  const navItemRefs = useRef<(HTMLElement | null)[]>([]);

  const [menu, setMenu] = useState<MenuInfo[]>(() => {
    const menus = navigation.resortMenus(cloneDeep(navigation.navigationInfo), {
      hyp,
      info,
      modernPreloadAvailable: Boolean(modernPreloadAvailable),
      partsAvailable,
    });

    return filterDisabledChild(menus);
  });

  const [layerPathMap, setLayerPathMap] = useState<Record<string, MenuID[]>>(
    {}
  );

  const latestMenuRef = useLatest(menu);
  const location = useLocation();
  const [elevation, setElevation] = useState(1);
  const { dark } = useDarkMode();
  const expanded = navigation.expanded.current;
  const lowerSM = useMaxQuery('sm');
  const xsToxl = useBetweenQuery('xs', 'xl');
  const isBlurBackground = useBlurBackgroundEnabled();
  const { expandButtonRef } = useContext(NavigationContext);
  const expandButton = useCreation(() => {
    if (lowerSM && expanded) {
      return { target: null, type: 'fixed' };
    }
    if (expandButtonRef?.current) {
      return { target: expandButtonRef.current, type: 'portal' };
    }
    return { target: null, type: 'none' };
  }, [lowerSM, expanded, expandButtonRef?.current]);

  const vantageProIndex = useMemo(() => {
    const proMenus = [
      'LenovoIdentityAdvisor',
      'LenovoSmartPerformance',
      'LenovoSmartLock',
      'PartsSupport',
      'PartsLookup',
    ];
    return menu.findIndex((m) => proMenus.includes(m.id));
  }, [menu]);

  useItemInViewport(
    navItemRefs.current,
    {
      threshold:
        (hyp['InViewportThreshold'] as { navigation: number })?.navigation ||
        0.9,
    },
    () => ({
      isExpand: expanded,
    })
  );

  useUpdateEffect(() => {
    let menus = navigation.resortMenus(cloneDeep(navigation.navigationInfo), {
      hyp,
      info,
      modernPreloadAvailable: Boolean(modernPreloadAvailable),
      partsAvailable,
    });
    menus = filterDisabledChild(menus);

    setMenu(menus);

    setLayerPathMap(() => {
      const map: Record<string, MenuID[]> = {};

      const traverseMenu = (menu: MenuInfo[], parentIds: MenuID[] = []) => {
        if (!menu) {
          return;
        }

        for (const node of menu) {
          if (node.route) {
            if (!map[node.route]) {
              map[node.route] = [];
            }
            map[node.route].push(...parentIds, node.id);
          }
          traverseMenu(node.child, [...parentIds, node.id]);
        }
      };

      traverseMenu(menus);
      return map;
    });
  }, [routes, modernPreloadAvailable]);

  const onMenuClick = useMemoizedFn((item: MenuInfo) => {
    if (item.isCategory) {
      navigate(ROUTER_MAP[item.child[0].route!].path);
    } else if (item.route) {
      navigate(ROUTER_MAP[item.route].path);
    }
    handleMenuPromotionClick(item.id);
  });

  useEffect(() => {
    if (tutorialAction.current.includes('keepNavigation')) {
      return;
    }
    navigation.eventEmitter.emit({
      reason: 'reset',
      value: false,
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useUpdateEffect(() => {
    const routeItem = retrieveRoute(location.pathname);
    if (routeItem && layerPathMap[routeItem.id]) {
      setCurrentMenuID(layerPathMap[routeItem.id][0]);
    } else {
      setCurrentMenuID('');
    }
  }, [layerPathMap, location.pathname]);

  useEffect(() => {
    const route = retrieveRoute(location.pathname);
    if (route && layerPathMap[route.id]) {
      navigation.setSecondaryMenu(
        latestMenuRef.current?.find(
          (menu) => menu.id === layerPathMap[route.id][0]
        ) ?? null
      );
    } else {
      navigation.setSecondaryMenu(null);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerPathMap, location.pathname]);
  useEffect(() => {
    const resizeDebounce = debounce(() => {
      setElevation(
        xsToxl && expanded ? 5 : isBlurBackground ? 0 : 1
      );
    }, 200);

    if (!dark) {
      window.addEventListener('resize', resizeDebounce);
      resizeDebounce();
    }

    return () => {
      if (!dark) {
        window.removeEventListener('resize', resizeDebounce);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, dark, isBlurBackground, xsToxl]);

  const isMenuOverlap = useMaxQuery('xl');

  const collapseIfNeed = () => {
    if (
      // TODO: remove this when we have a better solution
      !tutorialAction.current.includes('keepNavigation') &&
      navigation.expanded.current &&
      isMenuOverlap
    ) {
      navigation.eventEmitter.emit({
        reason: 'reset',
        value: false,
      });
    }
  };

  const onInteractiveAway = () => {
    collapseIfNeed();
  };

  useEffect(() => {
    collapseIfNeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMenuOverlap]);

  useEffect(() => {
    if (
      !tutorialAction.current.includes('keepNavigation') &&
      navigation.mode.current === 'sticky' &&
      expandedReason.current === 'user' &&
      expanded
    ) {
      firstMenuItemActionRef.current?.focusVisible();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  const update = useUpdate();
  const expandedReason = useRef<'dialog' | 'reset' | 'user'>();
  navigation.eventEmitter.useSubscription((event) => {
    update();
    expandedReason.current = event.reason;
  });

  return {
    currentMenuID,
    elevation,
    expandButton,
    firstMenuItemActionRef,
    layerPathMap,
    menu,
    navExpanded: expanded,
    navItemRefs,
    onInteractiveAway,
    onMenuClick,
    vantageProIndex,
  };
};
