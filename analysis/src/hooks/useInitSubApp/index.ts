// @ts-nocheck
import type { SubAppInfoInit } from '@lenovo/micro-frontends-iframe/container-app/sub-app-info';

import { useSendAppEvent } from '@components/app-event';
import { IframeArticleModal, IframeModal } from '@components/iframe-modal';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { NavigationContext } from '@contexts/navigation';
import { RegistryContext } from '@contexts/registry';
import { SmartServicesContext } from '@contexts/smart-services';
import { useSmartPerformanceCapability } from '@guards/use-smart-performance-capability';
import { useAppVersion } from '@hooks/useAppVersion';
import { useDialog } from '@hooks/useDialog';
import { useLogger } from '@hooks/useLogger';
import { usePreference } from '@hooks/usePreference';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { MenuPositionType } from '@lenovo/micro-frontends-iframe/container-app/menu-position-type.enum';
import { SubAppInfoSet } from '@lenovo/micro-frontends-iframe/container-app/sub-app-info';
import { useTheme } from '@vantage/ampersand-ui';
import { fireEvent } from '@vantage/core-bridge';
import { useLocalForageState } from '@vantage/core-hooks';
import {
  useEventListener,
  useLatest,
  useMemoizedFn,
  useMount,
  useUpdateEffect,
} from 'ahooks';
import { upperFirst } from 'es-toolkit/string';
import { useContext, useRef } from 'react';

import { useMetricsSetting } from '../useMetricsSetting';
import { useNavigate } from '../useNavigate';

export interface SubApp extends SubAppInfoInit {
  buildIn?: boolean;
  displayName?: string;
  isLegacy?: boolean;
  name: SubAppName;
  nominalRoutes: string[];
  page: string;
}

const useShadowMenuForModal = () => {
  const navigation = useContext(NavigationContext);
  const beforeStatusRef = useRef<'collapse' | 'expand' | 'unknown'>('unknown');
  return useMemoizedFn((_appName: string, isShadowMenu: boolean) => {
    if (isShadowMenu) {
      beforeStatusRef.current = navigation.expanded.current
        ? 'expand'
        : 'collapse';
      if (beforeStatusRef.current === 'expand') {
        navigation.eventEmitter.emit({
          reason: 'dialog',
          value: false,
        });
      }
    } else {
      if (beforeStatusRef.current !== 'expand') return;
      navigation.eventEmitter.emit({
        reason: 'dialog',
        value: true,
      });
      beforeStatusRef.current = 'unknown';
    }
  });
};

const useLoginInSubApp = () => {
  const dialog = useDialog();
  const { handleLogin, handleLogout, isLoggedIn } = useContext(LoginContext);
  const loginInSubApp = useMemoizedFn(
    async (silent: boolean, appFeature?: string) => {
      isLoggedIn && (await handleLogout(`${appFeature}-prelogin`));
      const showDialog = !silent;
      showDialog && dialog.showBackdrop();
      setTimeout(
        () => {
          handleLogin(
            () => {
              showDialog && dialog.closeDialog();
            },
            appFeature,
            silent
          );
        },
        isLoggedIn ? 1000 : 0
      );
    }
  );

  return { handleLogout, loginInSubApp };
};

const useSendLIDInSubApp = () => {
  const { state, userGuid, userName } = useContext(LoginContext);

  return useMemoizedFn((appName) => {
    if (state) {
      container.send(appName, 'setLid', {
        userGuid,
        userName,
      });
    }
  });
};

const useSyncLIDInSubApp = () => {
  const { trace } = useLogger();
  const { state, userGuid, userName } = useContext(LoginContext);
  const { subApps } = useContext(RegistryContext);
  const sendLIDInSubApp = useSendLIDInSubApp();

  useUpdateEffect(() => {
    if (!state) {
      return;
    }

    trace(`[lid] sync state to subapp: ${userGuid}`);
    subApps.forEach(({ name }) => {
      sendLIDInSubApp(name);
    });
  }, [userGuid, userName, state, subApps]);
};

const useInitSubApp = () => {
  const { appVersion } = useAppVersion();
  const { hyp } = useContext(GlobalContext);
  const dialog = useDialog();
  const { state: subAppState } = useContext(SmartServicesContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const inited = useRef(false);
  const navigateRef = useLatest(navigate);
  const { setupWithUserMetricsOption } = useMetricsSetting();
  const handleShadowMenuForModal = useShadowMenuForModal();
  const { handleLogout, loginInSubApp } = useLoginInSubApp();

  const sendLIDInSubApp = useSendLIDInSubApp();
  const sendAppEvent = useSendAppEvent();
  useSyncLIDInSubApp();
  const smartPerformanceCapability = useSmartPerformanceCapability();
  const [, setRatingConditionMet] = useLocalForageState<boolean | null>(
    '[LocalStorageKey] RatingConditionMet',
    null
  );

  const { preferenceState, setPreferenceState } = usePreference();

  useEventListener('message', (event) => {
    const { messageType, payload }: AppMessage = event.data;

    if (payload) {
      const { featureName, silent } = payload;
      switch (messageType) {
        case 'RequestLoginLenovoId':
          loginInSubApp(silent, featureName);
          break;
        case 'RequestLogoutLenovoId':
          handleLogout(featureName);
          break;
        default:
          break;
      }
    }
  });

  const appLoaded = useMemoizedFn(async (appMessage: AppMessage) => {
    container.send(appMessage.appName, 'setHeaderImage', {
      headerImage: '/v1/web/assets/default/images/NewUIBlueBackground.webp',
    });
    sendLIDInSubApp(appMessage.appName);
    fireEvent({
      EventArgs: String(Date.now()),
      Name: 'subAppLoaded',
    });
    sendAppEvent({
      payload: {},
      type: 'app-loaded',
    });

    if (appMessage.appName === 'productivity') {
      const { LenovoSmartPerformance } = await smartPerformanceCapability();
      container.send('productivity', 'setSmartPerformanceEnabled', {
        isSmartPerformanceEnabled: Boolean(LenovoSmartPerformance),
      });
    } else if (appMessage.appName === 'device') {
      container.send('device', 'preferenceSettings', preferenceState);
    }
  });

  useMount(() => {
    if (inited.current) return;
    inited.current = true;
    container.disableAutoRouteSynchronization();

    container.initContainerApp('consumer-ui', appVersion, '#sub-apps');

    container.initMenuInfo('#appBar', '#navigation', MenuPositionType.topLeft, {
      subAppEnteredByRoute: {
        iframeZIndexWithoutShadow: 'auto',
        iframeZIndexWithShadow: (theme.zIndex.modal - 1).toString(),
      },
    });

    container.addReceiverForShadowMenu();

    container.setHandlerBeforeSubAppConfigSet(async (subAppName) => {
      const preloadEnabled = '1';
      const hypName = upperFirst(subAppName.toLowerCase()) + 'LoadConfig';
      const appConfig = String(hyp[hypName]) || '';
      if (appConfig.includes('_')) {
        const [isPreloadEnabled, isAutoDestroyEnabled] = appConfig.split(
          '_',
          2
        );
        container.setSubAppInfo(
          subAppName,
          SubAppInfoSet.isPreloadEnabled,
          isPreloadEnabled === preloadEnabled
        );
        container.setSubAppInfo(
          subAppName,
          SubAppInfoSet.isAutoDestroyEnabled,
          isAutoDestroyEnabled === preloadEnabled
        );
        // LogInfo(
        //   `${subApp.name} config preload: ${subAppConfig.isPreloadEnabled} destroy: ${subAppConfig.isAutoDestroyEnabled}`
        // );
      }
    });
    container.addReceiver((appMessage: AppMessage) => {
      switch (appMessage.messageType) {
        case '[SmartLock] reRequestOrderStatus':
          subAppState.set('SmartLock.reRequestOrderStatus', true);
          break;
        case '[SmartPerformance] reRequestOrderStatus':
          subAppState.set('SmartPerformance.reRequestOrderStatus', true);
          break;
        case '[SystemUpdate] InstallationComplete':
        case '[SystemUpdate] UpdateCheckCompleted':
        case 'ratingRequest':
        case 'setWifiSecurityTurnedOn':
        case 'WifiSecurityTurnedOn':
          setRatingConditionMet(true);
          break;
        case '[Warranty] reRequestOrderStatus':
          subAppState.set('Warranty.reRequestOrderStatus', true);
          break;
        case 'enableMetrics':
          setupWithUserMetricsOption(appMessage.payload?.isEnabled);
          break;
        case 'getMicroFrontendAppsInformationForSupportApp':
          container.send(
            'support',
            'getMicroFrontendAppsInformationForSupportApp',
            container.getSubAppInfoList().map((subApp) => ({
              appName: subApp.name,
              version: subApp.webVersion,
            }))
          );
          break;
        case 'goBackInContainerApp':
          navigateRef.current(-1);
          break;
        case 'isLoaded':
          appLoaded(appMessage);
          break;
        case 'navigateInContainerApp':
          let url: string = appMessage.payload?.containerAppRoutePath;
          const replace: boolean = appMessage.payload?.replace;
          if (url !== undefined) {
            if (!url.startsWith('/')) {
              url = '/' + url;
            }
            if (url.startsWith('lenovo-vantage3:')) {
              url = url.split(':')[1];
            } else if (url.startsWith('/dashboard')) {
              url = url.replace('/dashboard', '');
            }
            navigateRef.current(url, {
              replace,
              state: {
                fromSubApp: appMessage.appName,
              },
            });
          }
          break;
        case 'openIframeArticleModal':
          dialog.openDialog(IframeArticleModal, {
            beforeClose: () => {
              container.send(appMessage.appName, 'closeIframeArticleModal');
            },
            childrenProps: {
              category: appMessage.payload?.metrics?.category,
              parent: appMessage.payload?.metrics?.parent,
              title: appMessage.payload?.title,
              type: appMessage.payload?.metrics?.type,
              url: appMessage.payload?.url,
            },
          });
          break;
        case 'openIframeModal':
          dialog.openDialog(IframeModal, {
            childrenProps: {
              name: appMessage.payload?.metrics?.metricsItemName,
              title: appMessage.payload?.title,
              url: appMessage.payload?.url,
            },
          });
          break;
        case 'RequestLoginLenovoId':
          loginInSubApp(
            appMessage.payload?.silent,
            appMessage.payload?.featureName
          );
          break;
        case 'RequestLogoutLenovoId':
          handleLogout(appMessage.payload.featureName);
          break;
        case 'shadowMenuForModal':
          handleShadowMenuForModal(
            appMessage.appName,
            appMessage.payload?.isShadowMenu
          );
          break;
        case 'updatePreferenceSettings':
          setPreferenceState(appMessage.payload);
          break;
        default:
          break;
      }
    });
  });
};

export { useInitSubApp };
