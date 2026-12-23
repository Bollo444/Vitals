import { NavigationContext } from '@contexts/navigation';
import { retrieveRoute, ROUTER_MAP } from '@routes/config';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';

export const useSubAppPageMenu = () => {
  const location = useLocation();
  const [activeMenu, updateActiveMenu] = useState<MenuID>('MyDevice');
  const context = useContext(NavigationContext);
  const secondaryMenu = useMemo(() => {
    const route = retrieveRoute(location.pathname);
    if (route && context.secondaryMenu) {
      if (
        context.secondaryMenu.child.find((i) => i.route && i.route === route.id)
      ) {
        return context.secondaryMenu;
      }
    }
    return null;
  }, [location, context.secondaryMenu]);

  useEffect(() => {
    if (!secondaryMenu) return;
    const activeRoute = secondaryMenu.child.find(
      (i) => i.route && ROUTER_MAP[i.route].path === location.pathname
    );
    if (activeRoute) updateActiveMenu(activeRoute.id);
  }, [location.pathname, secondaryMenu]);

  return { activeMenu, secondaryMenu };
};
