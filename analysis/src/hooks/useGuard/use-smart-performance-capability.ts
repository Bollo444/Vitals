import { GlobalContext } from '@contexts/global';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useZYMachine } from '@hooks/useZYMachine';
import { useLocalForage } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext, useRef } from 'react';

import { SubscribeType } from '../useSmartServices';

const useSendSmartPerformanceContract = () => {
  const { hyp } = useContext(GlobalContext);
  const { getItem, setItem } = useLocalForage();

  const smartPerformancePartsCap = getItem(
    '[LocalStorageKey] SmartPerformancePartsCap'
  );
  const subscribeRef = useRef<SubscribeType>(null);
  const { eventEmitter } = useContext(SummaryInfoContext);

  eventEmitter.useSubscription(({ smartPerformanceSubscribe }) => {
    subscribeRef.current = smartPerformanceSubscribe;
    if (!isNull(smartPerformanceSubscribe)) {
      setItem(
        '[LocalStorageKey] SmartPerformancePartsCap',
        smartPerformanceSubscribe
      );
    }
  });

  const getSubscribe = useMemoizedFn(async () => {
    return new Promise((resolve, reject) => {
      let timeout =
        (hyp['MenuTimeoutSmartPerformanceCapability'] as number) ?? 1000;
      timeout = timeout > 100 ? timeout - 100 : timeout;
      setTimeout(() => {
        if (!isNull(subscribeRef.current)) {
          setItem(
            '[LocalStorageKey] SmartPerformancePartsCap',
            subscribeRef.current
          );
          resolve(subscribeRef.current);
        } else {
          reject(null);
        }
      }, timeout);
    });
  });

  return async () => {
    if (hyp.SmartPerformanceAddin !== true) return false;
    if (
      smartPerformancePartsCap === null ||
      smartPerformancePartsCap === undefined
    ) {
      const cap = await getSubscribe();
      return cap === 'Purchased' || cap === 'Expire';
    }
    if (['Expire', 'Purchased'].includes(smartPerformancePartsCap)) {
      return true;
    }
    if (smartPerformancePartsCap === 'Not-Purchased') {
      (async function () {
        getSubscribe();
      })();
      return false;
    }
    return false;
  };
};

const useSmartPerformanceCapability: () => () => Promise<
  Partial<Record<RouteID, boolean>>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const { os } = info;
  const sendSmartPerformanceContract = useSendSmartPerformanceContract();
  return async () => {
    let c = {
      LenovoSmartPerformance: false,
      LenovoSmartUtility: false,
    };
    if (os.isSMode || isZYMachine) {
      c = {
        LenovoSmartPerformance: false,
        LenovoSmartUtility: false,
      };
    } else if (hyp['SmartPerformance'] === true) {
      c = {
        LenovoSmartPerformance: true,
        LenovoSmartUtility: true,
      };
    } else {
      const cap = await sendSmartPerformanceContract();
      c = { LenovoSmartPerformance: cap, LenovoSmartUtility: cap };
    }
    return c;
  };
};

export { useSmartPerformanceCapability };
