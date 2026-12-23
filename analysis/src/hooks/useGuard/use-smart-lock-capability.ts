import { GlobalContext } from '@contexts/global';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useZYMachine } from '@hooks/useZYMachine';
import { useLocalForage } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext, useRef } from 'react';

import { SubscribeType } from '../useSmartServices';

const useSendSmartLockContract = () => {
  const { hyp } = useContext(GlobalContext);
  const subscribeRef = useRef<SubscribeType>(null);
  const { getItem, setItem } = useLocalForage();
  const smartLockPartsCap = getItem('[LocalStorageKey] SmartLockPartsCap');
  const { eventEmitter } = useContext(SummaryInfoContext);

  eventEmitter.useSubscription(({ smartLockSubscribe }) => {
    subscribeRef.current = smartLockSubscribe;
    if (!isNull(smartLockSubscribe)) {
      setItem('[LocalStorageKey] SmartLockPartsCap', smartLockSubscribe);
    }
  });

  const getSubscribe = useMemoizedFn(async () => {
    return new Promise((resolve, reject) => {
      let timeout = (hyp['MenuTimeoutSmartLockCapability'] as number) ?? 1000;
      timeout = timeout > 100 ? timeout - 100 : timeout;
      setTimeout(() => {
        if (!isNull(subscribeRef.current)) {
          setItem('[LocalStorageKey] SmartLockPartsCap', subscribeRef.current);
          resolve(subscribeRef.current);
        } else {
          reject(null);
        }
      }, timeout);
    });
  });

  return async () => {
    if (hyp.SmartLockAddin !== true) return false;
    if (smartLockPartsCap === null || smartLockPartsCap === undefined) {
      const cap = await getSubscribe();
      return cap === 'Purchased' || cap === 'Expire';
    }
    if (['Expire', 'Purchased'].includes(smartLockPartsCap)) {
      return true;
    }
    if (smartLockPartsCap === 'Not-Purchased') {
      (async function () {
        getSubscribe();
      })();
      return false;
    }
    return false;
  };
};

const useSmartLockCapability: () => () => Promise<
  Partial<Record<RouteID, boolean>>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { os } = info;
  const sendSmartLockContract = useSendSmartLockContract();
  const { isZYMachine } = useZYMachine();
  return async () => {
    let c = {
      LenovoSmartLock: false,
    };
    if (os.isSMode || isZYMachine) {
      c = { LenovoSmartLock: false };
    } else if (hyp['SmartLock'] === true) {
      c = { LenovoSmartLock: true };
    } else {
      const cap = await sendSmartLockContract();
      c = { LenovoSmartLock: cap };
    }

    return c;
  };
};

export { useSmartLockCapability };
