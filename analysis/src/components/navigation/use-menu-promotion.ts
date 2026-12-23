import { useSendAppEvent } from '@components/app-event';
import { GlobalContext, PreviousGlobalContext } from '@contexts/global';
import { useBetaBadge } from '@hooks/useBetaFeatures';
import { retrieveRoute } from '@root/src/routes/config';
import { useLocalForage } from '@vantage/core-hooks';
import { useMount, useUpdate } from 'ahooks';
import { isUndefined } from 'es-toolkit/compat';
import { useContext, useEffect } from 'react';
import { useLocation } from 'react-router';

import {
  applyMenuPromotionConfig,
  getMenuPromotionConfig,
  MENU_PROMOTION_CACHE_KEY,
  type MenuPromotionCache,
} from './menu-promotion-cache';

const isUtilitiesMenu = (menuId: MenuID) => menuId === 'Utilities';

const useBetaMenuConfig = () => {
  const { hyp } = useContext(GlobalContext);
    const betaMenuKeys = ((hyp.BetaMenu ?? 'AI') as string).split(
    ','
  ) as MenuID[];
  const betaContent = 'BETA';
  const isBetaMenu = (menuId: MenuID) => betaMenuKeys.includes(menuId);

  return { betaContent, isBetaMenu };
};

export const useMenuPromotion = () => {
  const { getItem, setItem } = useLocalForage();
  const sendAppEvent = useSendAppEvent();
  const updateMenuPromotion = useUpdate();
  const { hyp } = useContext(GlobalContext);
  const transparent = hyp.MenuPromotionTransparent === true;
  const { isBetaMenu } = useBetaMenuConfig();

  const handleMenuPromotionClick = (menuId: MenuID) => {
    const cache = (getItem(MENU_PROMOTION_CACHE_KEY) ??
      {}) as MenuPromotionCache;
    const promotion = cache[menuId];
    if (promotion && promotion.clicked === false) {
      const beta = isBetaMenu(menuId);
      setItem(MENU_PROMOTION_CACHE_KEY, {
        ...cache,
        [menuId]: { ...promotion, clicked: true },
      });
      sendAppEvent({
        payload: {
          n: `RedDot-${menuId}`,
          p: 'transparent',
          parent: 'Navigation',
          v: { beta, transparent },
        },
        type: 'feature-click',
      });
      updateMenuPromotion();
    }
  };

  return { handleMenuPromotionClick };
};

export const useMenuItemPromotion = (menuId: MenuID) => {
  const { getItem, setItem } = useLocalForage();
  const { hyp } = useContext(GlobalContext);
  const { hyp: prevHyp } = useContext(PreviousGlobalContext);
  const updatePromotion = useUpdate();
  const sendAppEvent = useSendAppEvent();
  const { betaContent, isBetaMenu } = useBetaMenuConfig();
  const cache = (getItem(MENU_PROMOTION_CACHE_KEY) ?? {}) as MenuPromotionCache;
  const beta = isBetaMenu(menuId);
  const transparent = hyp.MenuPromotionTransparent === true;
  const promotionConfig = getMenuPromotionConfig(hyp, menuId);
  const { dismissUtilitiesBetaBadge, showUtilitiesBetaBadge } = useBetaBadge();
  const clicked = cache[menuId]?.clicked;
  const enableUtilitiesBetaBadge = Boolean(hyp['EnableUtilitiesBetaBadge']);
  const useUtilitiesBadge =
    isUtilitiesMenu(menuId) && enableUtilitiesBetaBadge;
  const showRedDot = clicked === false && !transparent;
  const showPromotion = useUtilitiesBadge ? showUtilitiesBetaBadge : showRedDot;
  const location = useLocation();

  const currentRoute = retrieveRoute(location.pathname)?.id;
  const isUtilitiesRoute = currentRoute === 'Utilities';

  useEffect(() => {
    if (!useUtilitiesBadge || !isUtilitiesRoute) {
      return;
    }
    if(showUtilitiesBetaBadge) {
      dismissUtilitiesBetaBadge();
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useUtilitiesBadge, isUtilitiesRoute, showUtilitiesBetaBadge]);

  useMount(() => {
    const prevCache = (getItem(MENU_PROMOTION_CACHE_KEY) ??
      {}) as MenuPromotionCache;
    const previousPromotionConfig = getMenuPromotionConfig(
      prevHyp ?? {},
      menuId
    );
    const transparentChanged =
      !isUndefined(prevHyp) &&
      prevHyp.MenuPromotionTransparent !== hyp.MenuPromotionTransparent;
    const versionChanged =
      !isUndefined(prevHyp) &&
      !isUndefined(promotionConfig) &&
      promotionConfig.enabled &&
      (previousPromotionConfig?.enabled === false ||
        previousPromotionConfig?.version !== promotionConfig.version);
    const configChanged =
      isUndefined(prevHyp) || transparentChanged || versionChanged;
    let updatedCache = prevCache;

    if (promotionConfig) {
      updatedCache = applyMenuPromotionConfig(
        prevCache,
        menuId,
        promotionConfig,
        transparentChanged
      );
      setItem(MENU_PROMOTION_CACHE_KEY, updatedCache);
      updatePromotion();
    }

    if (configChanged) {
      sendAppEvent({
        payload: { menuId },
        type: 'promotion-config-changed',
      });
    }

    if (updatedCache[menuId]?.clicked === false) {
      sendAppEvent({
        payload: {
          cat: 'r',
          ctx: { beta, menuId, transparent },
          n: `RedDot-${menuId}`,
          parent: 'Navigation',
        },
        type: 'item-loaded',
      });
    }
  });

  return {
    promotionContent: useUtilitiesBadge || beta ? betaContent : '',
    showPromotion,
  };
};
