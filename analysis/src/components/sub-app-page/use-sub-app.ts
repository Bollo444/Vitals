import { useNavExpand } from '@components/app-bar/use-app-bar';
import { APP_BAR_FIXED_HEIGHT } from '@components/app-bar/consts';
import { OFFLINE_REMINDER_HEIGHT } from '@components/global-offline-reminder';
import { GlobalOfflineContext } from '@contexts/global-offline';
import { RegistryContext } from '@contexts/registry';
import { useLogger } from '@hooks/useLogger';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import {
  useBetweenQuery,
  useMaxQuery,
  useMeasure,
  useMinQuery,
} from '@vantage/core-hooks';
import { useMemoizedFn, useMount } from 'ahooks';
import { once } from 'es-toolkit/function';
import {
  Ref,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  MENU_EXPANDED_WIDTH,
  MENU_FIEXED_WIDTH,
} from '../navigation/consts';
import {
  SUB_APP_BACK_HEIGHT,
  SUB_APP_BREADCRUMB_HEIGHT,
  SUB_APP_MENU_FIXED_HEIGHT,
} from './consts';

export const useSubApp = (props: {
  name: SubAppName;
  ref: Ref<{ updateActive: (val: boolean) => void }>;
  withBack: boolean;
  withBreadcrumb: boolean;
  withMenu: boolean;
}) => {
  const { name, ref, withBack, withBreadcrumb, withMenu } = props;
  const isMount = useRef(false);
  const [isShadowMenu, setIsShadowMenu] = useState(false);
  const [active, setActive] = useState(false);
  const [appLoaded, setAppLoaded] = useState(false);
  const { duration, end, start } = useMeasure(name);
  const { info } = useLogger();
  const { subApps } = useContext(RegistryContext);
  const isCurrentSubapp = useRef(false);

  const logPerformance = useMemoizedFn(
    once(() => info(`sub app ${name} loaded in ${duration()}ms`))
  );

  const updateActive = (val: boolean) => {
    isCurrentSubapp.current = val;
    setActive(val);
    if (val) {
      start();
      if (subApps.find((subApp) => subApp.name === name)?.buildIn) {
        setAppLoaded(true);
      } else {
        container.openSubApp(name, {
          containerSelector: '#sub-app-' + name,
          isTimeoutHandlerEnabled:
            window.VantageShellExtension.MsWebviewHelper.getInstance()
              ?.isInOfflineMode !== true,
        });
        isMount.current = true;
      }
    } else {
      if (isMount.current) {
        container.closeSubApp(name);
      }
    }
  };

  useLayoutEffect(() => {
    return () => {
      container.destroySubApp(name);
    };
  }, [name]);

  useEffect(() => {
    if (subApps.find((subApp) => subApp.name === name)?.buildIn) return;
    const sub = container.getSubAppInfo(name);
    if (!sub) return;

    const cb = ((event: CustomEvent<{ isTrue: boolean }>) => {
      setAppLoaded(event.detail.isTrue);
    }) as EventListener;
    container.subscribeSubAppSuccessfullyLoaded(name, cb);
    return () => {
      container.unsubscribeSubAppSuccessfullyLoaded(name, cb);
    };
  }, [name, subApps]);

  useImperativeHandle(ref, () => ({
    updateActive,
  }));

  const upperXL = useMinQuery('xl');
  const lowerLG = useMaxQuery('lg');
  const xsTosm = useBetweenQuery('xs', 'sm');
  const { expanded: navExpanded } = useNavExpand();
  const { show: showOfflineReminder } = useContext(GlobalOfflineContext);
  const position = {
    left: xsTosm
      ? 0
      : upperXL && navExpanded
        ? MENU_EXPANDED_WIDTH
        : MENU_FIEXED_WIDTH,
    top:
      APP_BAR_FIXED_HEIGHT +
      SUB_APP_MENU_FIXED_HEIGHT * Number(withMenu && lowerLG) +
      SUB_APP_BREADCRUMB_HEIGHT * Number(withBreadcrumb) +
      SUB_APP_BACK_HEIGHT * Number(withBack) +
      (showOfflineReminder ? OFFLINE_REMINDER_HEIGHT : 0),
  };

  useLayoutEffect(() => {
    if (!active) return;
    if (subApps.find((subApp) => subApp.name === name)?.buildIn) return;
    container.setPositionAndSizeInSubApp(
      name,
      position.left,
      position.top
    );
  }, [active, appLoaded, name, position.left, position.top, subApps]);

  useEffect(() => {
    if (!appLoaded) return;

    end();
    logPerformance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appLoaded]);

  const handleShadowMenu = useMemoizedFn((isShadowMenu: boolean) => {
    if (isCurrentSubapp.current) {
      setIsShadowMenu(isShadowMenu);
    }
  });

  useMount(() => {
    container.addReceiver((appMessage: AppMessage) => {
      if (
        appMessage.messageType === 'shadowMenuForModal' &&
        appMessage.payload &&
        appMessage.appName == name
      ) {
        const payload = appMessage.payload as { isShadowMenu: boolean };
        handleShadowMenu(payload.isShadowMenu);
      }
    });
  });

  return {
    active,
    appLoaded,
    isShadowMenu,
    position,
  };
};
