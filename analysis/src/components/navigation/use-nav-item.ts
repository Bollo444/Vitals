import { retrieveRoute } from '@routes/config';
import { isEmpty } from 'es-toolkit/compat';
import { useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router';

import { NavigationLayerPathContext } from './navigation-layer-path';

interface MenuIconProps {
  menuId: MenuID;
}
const useMenuIcon = ({ menuId }: MenuIconProps) => {
  const location = useLocation();
  const [isActive, setIsActive] = useState(false);

  const layerPathMap = useContext(NavigationLayerPathContext);

  useEffect(() => {
    if (isEmpty(layerPathMap)) {
      return;
    }
    const routeId = retrieveRoute(location.pathname)?.id;
    if (!routeId || !layerPathMap[routeId]) {
      setIsActive(false);
      return;
    }
    setIsActive(layerPathMap[routeId].includes(menuId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerPathMap, location.pathname]);

  return {
    isActive,
  };
};

export { useMenuIcon };
