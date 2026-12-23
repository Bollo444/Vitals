import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { RouteContext } from '@contexts/route';
import { TutorialContext } from '@contexts/tutorial';
import { useLoginCapability } from '@guards/index';
import { useDialog } from '@hooks/useDialog';
import { useNavigate } from '@hooks/useNavigate';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import { ROUTER_MAP } from '@root/src/routes/config';
import { useMinQuery } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { noop } from 'es-toolkit/function';
import { cloneDeep } from 'es-toolkit/object';
import { useContext, useEffect, useRef, useState } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  AccountMenuInfo,
  DEFAULT_ACCOUNT_MENU,
  FEATURE_ACCOUNT_MENU,
} from './menu';
import { useFeatureMenu } from './use-feature-menu';

const About = React.lazy(() => import('../about/about'));

export const useAccountMenu = ({
  close,
  onCheckInOpen,
  open,
  openNotificationCenter,
  showSearch,
}: {
  close: () => void;
  onCheckInOpen: () => void;
  open: boolean;
  openNotificationCenter: () => void;
  showSearch: boolean;
}) => {
  const { ready: routerReady } = useContext(RouteContext);
  const { firstName, handleLogin, handleLogout, isLoggedIn, lastName } =
    useContext(LoginContext);
  const { hyp } = useContext(GlobalContext);
  const {
    checkInEnabled,
    handleSearchClick,
    showNotificationCenter,
    showUDSMarket,
    udsMarketUrl,
  } = useFeatureMenu();
  const upperSM = useMinQuery('sm');
  const { isLoginSupported } = useLoginCapability();
  const { t } = useTranslation();
  const dialog = useDialog();
  const navigate = useNavigate();
  const [menus, setMenus] = useState(() => {
    const resultMenu = cloneDeep([
      ...FEATURE_ACCOUNT_MENU,
      ...DEFAULT_ACCOUNT_MENU,
    ]);
    if (showSearch) {
      const item = resultMenu.find((m) => m.id === 'search');
      item!.hide = showSearch && !upperSM;
    }
    if (showNotificationCenter) {
      const item = resultMenu.find((m) => m.id === 'notificationCenter');
      item!.hide = showNotificationCenter && !upperSM;
    }
    if (checkInEnabled) {
      const item = resultMenu.find((m) => m.id === 'dailyCheckIn');
      item!.hide = !upperSM;
    }
    if (showUDSMarket) {
      const item = resultMenu.find((m) => m.id === 'udsMarketplace');
      item!.hide = showUDSMarket && !upperSM;
    }
    if (hyp['LenovoIdLoginWithBrowser2']) {
      let item = resultMenu.find((m) => m.id === 'login');
      item!.label = 'account.signIn';
      item!.group = 'lenovoid';
      item!.icon = LoginIcon;
      item = resultMenu.find((m) => m.id === 'logout');
      item!.label = 'account.signOut';
      item!.icon = LogoutIcon;
      item!.group = 'lenovoid';
    }
    if (hyp['AppTutorial']) {
      const tutorialItem = resultMenu.find((m) => m.id === 'tutorial');
      tutorialItem!.hide = false;
    }

    if (hyp['VantageOffers']) {
      const vantageOffersItem = resultMenu.find(
        (m) => m.id === 'vantageOffers'
      );
      vantageOffersItem!.hide = false;
    }

    return resultMenu;
  });

  const [greeting, setGreeting] = useState(
    hyp['LenovoId'] === false ? '' : 'account.greeting.morning'
  );
  const [userName, setUserName] = useState(
    isEmpty(firstName) || hyp['LenovoId'] === false
      ? t('account.user')
      : firstName
  );
  const [initials, setInitials] = useState<null | string>();

  const updateGreeting = useMemoizedFn(() => {
    if (!greeting) return;
    const time = new Date();
    const hour = time.getHours();
    const minute = time.getMinutes();
    let g = 'night';
    if (hour > 5 && hour < 12) {
      g = 'morning';
    } else if ((hour >= 12 && hour < 17) || (hour === 17 && minute === 0)) {
      g = 'afternoon';
    } else if ((hour >= 17 && hour < 20) || (hour === 20 && minute === 0)) {
      g = 'evening';
    }
    setGreeting(`account.greeting.${g}`);
  });

  const updateLenovoIdInfo = useMemoizedFn(() => {
    setMenus((prev) => {
      const loginItem = prev.find((m) => m.id === 'login');
      const logoutItem = prev.find((m) => m.id === 'logout');
      loginItem!.hide = isLoginSupported ? isLoggedIn : true;
      logoutItem!.hide = isLoginSupported ? !isLoggedIn : true;
      return [...prev];
    });
    if (isLoginSupported) {
      const initial = firstName?.charAt(0) + lastName?.charAt(0);
      setUserName(isEmpty(firstName) ? t('account.user') : firstName);
      setInitials(isEmpty(initial) ? null : initial.toUpperCase());
    }
  });

  useEffect(() => {
    setMenus((prev) => {
      const searchItem = prev.find((m) => m.id === 'search');
      searchItem!.hide = !(showSearch && !upperSM);

      const notificationCenterItem = prev.find(
        (m) => m.id === 'notificationCenter'
      );
      notificationCenterItem!.hide = !(showNotificationCenter && !upperSM);

      const dailyCheckInItem = prev.find((m) => m.id === 'dailyCheckIn');
      dailyCheckInItem!.hide = !(checkInEnabled && !upperSM);

      const udsMarketplaceItem = prev.find((m) => m.id === 'udsMarketplace');
      udsMarketplaceItem!.hide = !(showUDSMarket && !upperSM);

      return [...prev];
    });
  }, [
    upperSM,
    showSearch,
    showNotificationCenter,
    showUDSMarket,
    checkInEnabled,
  ]);

  useEffect(() => {
    setMenus((prev) => {
      const preference = prev.find((m) => m.id === 'preference');
      if (preference) {
        preference.hide = ROUTER_MAP['Settings'].disabled !== false;
      }
      return [...prev];
    });
  }, [routerReady]);

  useMount(() => {
    updateLenovoIdInfo();
    updateGreeting();
  });

  useUpdateEffect(() => {
    updateLenovoIdInfo();
  }, [isLoggedIn, firstName, lastName, isLoginSupported]);

  useUpdateEffect(() => {
    updateGreeting();
  }, [open]);

  const afterMenuExited = useRef<(() => void) | null>(null);
  const onMenuExited = () => {
    afterMenuExited.current?.();
    afterMenuExited.current = null;
  };

  const clickMenuItem = useMemoizedFn((menu: AccountMenuInfo) => {
    if (menu.path) {
      navigate(menu.path);
    } else {
      switch (menu.action) {
        case 'logout':
          handleLogout('logout-menu');
          break;
        case 'openAboutVantage':
          dialog.openDialog(About);
          break;
        case 'openDailyCheckInModal':
          afterMenuExited.current = onCheckInOpen;
          break;
        case 'openLenovoId':
          dialog.showBackdrop();
          handleLogin(() => {
            dialog.closeDialog();
          }, 'NavigationLenovoAccount.Submenu');
          break;
        case 'openNotificationCenterModal':
          openNotificationCenter();
          break;
        case 'openTutorial':
          import('@components/app-tutorial/tutorial-config')
            .then((res) => {
              dialog.openTutorial(
                { highlights: res.config, mode: 'total' },
                { priority: 0 }
              );
            })
            .catch(noop);
          break;
        case 'toSearch':
          handleSearchClick();
          break;
        case 'toUdsMarketplace':
          window.open(udsMarketUrl, '_blank', 'noopener');
          break;
        default:
          break;
      }
    }
    close();
  });

  const { action: tutorialAction } = useContext(TutorialContext);
  const handleClose = () => {
    // TODO: remove this when we have a better solution
    if (tutorialAction.current.includes('keepAccountMenu')) {
      return;
    }
    close();
  };

  const onListKeyDown = (event: React.KeyboardEvent) => {
    if (['Escape', 'Tab'].includes(event.key)) {
      handleClose();
    }
  };

  const visibleMenus = menus.filter((m) => !m.hide);

  return {
    clickMenuItem,
    greeting,
    initials,
    isLoggedIn,
    menus: visibleMenus,
    onClickAway: handleClose,
    onListKeyDown,
    onMenuExited,
    userName,
  };
};
