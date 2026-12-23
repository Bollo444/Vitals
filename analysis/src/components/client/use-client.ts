import { BETA_FEATURES } from '@components/navigation/navigations';
import { ActivateContext } from '@contexts/activate';
import { GlobalContext } from '@contexts/global';
import { RouteContext } from '@contexts/route';
import { useNavigate } from '@hooks/useNavigate';
import { useProtocol } from '@hooks/useProtocol';
import { useZYMachine } from '@hooks/useZYMachine';
import { retrieveRoute } from '@routes/config';
import {
  useCreation,
  useMemoizedFn,
  useMount,
  usePrevious,
  useUpdateEffect,
} from 'ahooks';
import { omit } from 'es-toolkit/object';
import { isFunction } from 'es-toolkit/predicate';
import { useContext, useEffect, useRef } from 'react';
import React from 'react';
import { useLocation } from 'react-router';

import { useSendAppEvent } from '../app-event';

export const useClient = () => {
  const { mf } = useContext(GlobalContext);
  const { ready: routerReady } = useContext(RouteContext);
  const location = useLocation();
  const navigate = useNavigate();
  const parseProtocol = useProtocol();
  const previousLocation = usePrevious(location);
  const sendAppEvent = useSendAppEvent();
  const { eventEmitter: activateEmitter } = useContext(ActivateContext);
  const { hyp, info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const { os } = info;
  const cn = os.country === 'CN' || isZYMachine;

  const isDashboard =
    location.pathname === '/' &&
    !new URL(`https://dummy${location.search}`).searchParams.has('protocol');

  const isHome = !cn;

  const isPreference = location.pathname === '/settings';
  const isActivation = location.pathname === '/activation';
  const isJoinCompany = location.pathname === '/joincompany';

  useEffect(() => {
    if (!routerReady) return;
    const route = retrieveRoute(location.pathname);
    if (route && !route.subApp && route.disabled !== false) {
      navigate('/', {
        replace: true,
      });
    }
  }, [location, navigate, routerReady]);
  const { updateCaps } = useContext(RouteContext);

  const handleProtocol = useMemoizedFn(
    (isFirstLaunch: boolean, search: string) => {
      const protocolRoute = parseProtocol(search);
      if (!protocolRoute) return;

      if (protocolRoute.type === 'navigation') {
        let routeInfo = retrieveRoute(protocolRoute.payload.pathname);

        if (routeInfo?.subApp === 'ai' && hyp[`${routeInfo.id}`]) {
          updateCaps({
            AI: true,
            [routeInfo.id]: true,
          });
        }
        if (
          routeInfo &&
          BETA_FEATURES.some((feature) => feature.route === routeInfo!.id) &&
          (
            (hyp['BetaProgramConfig'] as { enableFeatures?: string[] })
              ?.enableFeatures ?? []
          ).includes(routeInfo.id)
        ) {
          updateCaps({
            [routeInfo.id]: true,
          });
        }

        const state = omit(protocolRoute.payload, ['pathname']);

        if (isFirstLaunch && (!routeInfo || routeInfo.disabled)) {
          routeInfo = retrieveRoute('/');
        }

        if (!routeInfo || routeInfo.disabled) return;

        navigate(routeInfo.path, {
          replace: isFirstLaunch,
          state,
        });
      } else if (protocolRoute.type === 'activate') {
        activateEmitter.emit(protocolRoute.payload);
        if (isFirstLaunch) {
          // current url has the unnecessary protocol param,
          // however we did not get the chance to remove it after react router take over
          navigate('/', {
            replace: true,
          });
        }
      }
    }
  );

  useMount(() => {
    handleProtocol(true, location.search);
    try {
      window.chrome.webview.hostObjects.vantageAPI.Shell.SetRedirectUrlHandler(
        (url: string) =>
          handleProtocol(false, new URL(url).hash.replace('#/', ''))
      );
    } catch (e) {}
  });

  const firstPage = useRef(true);
  useUpdateEffect(() => {
    if (firstPage.current) {
      firstPage.current = false;
    } else {
      sendAppEvent({
        payload: {
          page: retrieveRoute(previousLocation!.pathname)?.pageName,
        },
        type: 'page-leave',
      });
    }

    sendAppEvent({
      payload: {
        page: retrieveRoute(location.pathname)?.pageName,
      },
      type: 'page-enter',
    });
  }, [location.key]);

  const onMountSlotEnabled = mf.meta.exposes.client?.['on-mount'];

  const OnMountSlot = useCreation(
    () =>
      React.lazy(() =>
        (
          mf.loadSlot('client', 'on-mount') as Promise<{
            default: React.FunctionComponent;
          }>
        ).then((module) => {
          if (!isFunction(module?.default)) {
            throw new Error('Invalid client onMount slot');
          }
          return module;
        })
      ),
    []
  );

  return {
    isActivation,
    isDashboard,
    isHome,
    isJoinCompany,
    isPreference,
    OnMountSlot: onMountSlotEnabled ? OnMountSlot : null,
    routerReady,
  };
};
