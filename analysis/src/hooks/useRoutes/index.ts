import { GlobalContext } from '@contexts/global';
import { useLogger } from '@hooks/useLogger';
import { initializeRoutes, RouteInfo, ROUTER_MAP } from '@routes/config';
import { useRouteCaps } from '@routes/route-caps';
import { useMount, useThrottleFn } from 'ahooks';
import { isArray, isEmpty } from 'es-toolkit/compat';
import { isFunction, isUndefined } from 'es-toolkit/predicate';
import { useContext, useState } from 'react';

export const useRoutes = (routesInfo: RouteInfo[]) => {
  const { asyncCaps, syncCaps } = useRouteCaps();
  const { info: infoLog } = useLogger();
  const [ready, doneRouter] = useState(false);
  const { hyp, routeCapabilities } = useContext(GlobalContext);

  initializeRoutes(routesInfo, {
    minigaming: Boolean(hyp['MiniGaming']),
    supportHardwareScanV2: Boolean(hyp['ExperimentalHardwareScanNewUI']),
  });

  const checkCapabilities = (
    cap:
      | (() => Record<string, boolean | undefined>)
      | Record<string, boolean | undefined>
  ) => {
    if (isUndefined(cap)) return;
    if (isFunction(cap)) {
      cap = cap();
    }
    for (const key in cap) {
      if (isUndefined(ROUTER_MAP[key])) continue;

      if (ROUTER_MAP[key]?.lock === true) {
        continue;
      }
      const value = cap[key as RouteID];
      ROUTER_MAP[key].disabled = !value;
    }
  };
  const [routes, updateRoutes] = useState<Partial<Record<RouteID, RouteInfo>>>(
    () => {
      routeCapabilities.forEach(({ caps }) => {
        for (const key in caps) {
          if (hyp[`RouteCap${key}`] && ROUTER_MAP[key]) {
            const value = caps[key as RouteID];
            ROUTER_MAP[key].disabled = !value;
            ROUTER_MAP[key].lock = true;
          }
        }
      });

      syncCaps.forEach(checkCapabilities);

      return { ...ROUTER_MAP };
    }
  );

  const { run: refreshRoutesThrottled } = useThrottleFn(
    () => {
      updateRoutes({
        ...ROUTER_MAP,
      });
    },
    { leading: true, trailing: true, wait: 50 }
  );

  useMount(() => {
    Promise.allSettled(
      asyncCaps.map(({ checker, key }) => {
        let timeoutId: number;
        let isTimeout = false;
        const defaultCaps = isArray(checker) ? checker[0] : {};
        const fn = isArray(checker) ? checker[1] : checker;
        if (!isEmpty(defaultCaps)) {
          checkCapabilities(defaultCaps);
          refreshRoutesThrottled();
        }

        return Promise.race([
          fn().then((cap) => {
            if (isTimeout) return {};
            checkCapabilities(cap);
            refreshRoutesThrottled();
            clearTimeout(timeoutId);
            return cap;
          }),
          new Promise((resolve) => {
            const timeout = (hyp[`MenuTimeout${key}`] as number) ?? 1000;
            timeoutId = window.setTimeout(() => {
              infoLog(
                `Menu capability ${key} Timeout occurred after ${timeout} milliseconds.`
              );
              resolve({});
              isTimeout = true;
            }, timeout);
          }),
        ]);
      })
    ).then(() => {
      // if something went wrong, set disabled to true
      for (const key in ROUTER_MAP) {
        const item = ROUTER_MAP[key as RouteID];
        if (isUndefined(item.disabled)) {
          item.disabled = true;
        }
      }

      refreshRoutesThrottled();
      doneRouter(true);
    });
  });

  return {
    ready,
    routes,
    updateCaps: (rec: Partial<Record<RouteID, boolean>>) => {
      for (const key in rec) {
        const item = ROUTER_MAP[key];
        item.disabled = !rec[key as RouteID];
      }

      updateRoutes({
        ...ROUTER_MAP,
      });
    },
  };
};
