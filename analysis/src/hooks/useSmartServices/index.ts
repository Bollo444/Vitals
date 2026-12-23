import { GlobalContext } from '@contexts/global';
import { PerformanceScanInfo } from '@contexts/smart-services';
import { useLogger } from '@hooks/useLogger';
import {
  createSHA,
  useLocalForageState,
  useSanitizeUrl,
} from '@vantage/core-hooks';
import { useCreation, useMemoizedFn } from 'ahooks';
import axios from 'axios';
import { isFunction, isNull } from 'es-toolkit/predicate';
import { useContext, useState } from 'react';

interface OptionsType {
  onSuccess?: (orderList: OrderDataType[]) => boolean;
  params: Record<string, string>;
  path: string;
}

interface OrderDataType {
  [key: string]: any;
  currentTime: string;
  dataType: string;
  expiredTime: string;
  releaseDate: string;
  status: string;
}

interface SubscribeData {
  code: number;
  costMillis: number;
  data: OrderDataType[];
  msg: { desc: string; value: null | string };
  requestId: string;
  responseHost: string;
}

type SubscribeType = 'Expire' | 'Not-Purchased' | 'Purchased' | null;
type WebAppName = 'SmartLockWebApp' | 'SmartPerformanceWebApp';

const checkPerformanceSubscribing = (orderList: OrderDataType[]): boolean => {
  let validOrderList: OrderDataType[] = [];
  if (orderList.length > 0) {
    validOrderList = orderList.filter(
      (item: OrderDataType) => item.dataType?.toUpperCase() === 'SUMMARY'
    );
    if (validOrderList.length === 0) {
      validOrderList = orderList
        .filter(
          (item: OrderDataType) =>
            new Date(item.releaseDate) < new Date(item.currentTime)
        )
        .sort((item1: OrderDataType, item2: OrderDataType) => {
          return (
            new Date(item2.expiredTime).getTime() -
            new Date(item1.expiredTime).getTime()
          );
        });
    }
  }
  if (validOrderList.length > 0) {
    const {
      currentTime,
      dataType,
      expiredTime,
      nowTime,
      orderType,
      products,
      status,
    } = validOrderList[0];
    if (status?.toUpperCase() === 'COMPLETED') {
      if (orderType?.toUpperCase() === 'SUBSCRIPTION') {
        return products[0]?.subscriptionStatus?.toUpperCase() === 'ACTIVE';
      } else {
        const _currentTime =
          dataType?.toUpperCase() === 'SUMMARY' ? nowTime : currentTime;
        return new Date(expiredTime) > new Date(_currentTime);
      }
    }
  }
  return false;
};

const checkLockSubscribing = (orderList: OrderDataType[]): boolean => {
  const orders = orderList.filter((order: OrderDataType) => {
    const releaseTimeValid =
      new Date(order.releaseDate) < new Date(order.currentTime);
    const expiredTimeValid =
      new Date(order.expiredTime) > new Date(order.currentTime);
    return releaseTimeValid && expiredTimeValid;
  });
  return orders.length > 0;
};

const useSmartServiceSubscribe = () => {
  const logger = useLogger();
  const { info } = useContext(GlobalContext);
  const [smartLockPartsCap] = useLocalForageState(
    '[LocalStorageKey] SmartLockPartsCap',
    null as SubscribeType
  );
  const [smartPerformancePartsCap] = useLocalForageState(
    '[LocalStorageKey] SmartPerformancePartsCap',
    null as SubscribeType
  );
  const sha256 = createSHA();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const functionsMap = useCreation(
    () =>
      new Map<WebAppName, Function>([
        ['SmartLockWebApp', checkLockSubscribing],
        ['SmartPerformanceWebApp', checkPerformanceSubscribing],
      ]),
    []
  );
  const sanitizeUrl = useSanitizeUrl();

  const requestGet = useMemoizedFn(
    (path: string, params: Record<string, string>): Promise<SubscribeData> => {
      const request = sanitizeUrl(
        `${apiRoot}${path}?${new URLSearchParams(params).toString()}`
      );

      return axios(request, { headers: { source: 'COMPANION' }, method: 'GET' })
        .then((response) => {
          if (response.status !== 200) {
            throw new Error(response.statusText);
          }
          return response.data;
        })
        .catch((error) => {
          logger.info(error);
          return {};
        });
    }
  );

  const requestParams = useMemoizedFn(
    async (params: Record<string, string>) => {
      const _hash = await sha256(
        info.hw.serialnumber + info.hw.mtm + window.btoa(params.hash)
      );
      params.hash = _hash;
      return params;
    }
  );

  const getPrevSubscribed = useMemoizedFn((type: WebAppName) => {
    const subscribedMaps = new Map<WebAppName, SubscribeType>([
      ['SmartLockWebApp', smartLockPartsCap],
      ['SmartPerformanceWebApp', smartPerformancePartsCap],
    ]);
    return subscribedMaps.get(type);
  });

  // Not-Purchased means it has not been purchased before.
  // Expire means the current status is not purchased.
  // Purchased means the current status is purchased
  const getSubscribe = useMemoizedFn(
    async ({ params, path }: OptionsType, force = false) => {
      const prevSubscribed = getPrevSubscribed(params.clientTag as WebAppName);
      if (
        isNull(prevSubscribed) ||
        prevSubscribed === 'Not-Purchased' ||
        force
      ) {
        const _params = await requestParams(params);
        const res = await requestGet(path, _params);
        const onSuccess = functionsMap.get(params.clientTag as WebAppName);

        if (
          res.code === 0 &&
          res.data.length > 0 &&
          res.msg.desc?.toLowerCase() === 'success' &&
          isFunction(onSuccess)
        ) {
          return onSuccess(res.data) ? 'Purchased' : 'Expire';
        } else {
          return 'Not-Purchased';
        }
      } else {
        return prevSubscribed;
      }
    }
  );

  return {
    getSubscribe,
  };
};

const useSmartServicesProvider = () => {
  const state = useCreation(() => new Map(), []);
  const [performanceScanInfo, setPerformanceScanInfo] =
    useState<PerformanceScanInfo>({
      isCancel: false,
      percentage: 0,
      status: 'NotStart',
    });

  const setSmartPerformanceScanInfo = useMemoizedFn(
    (info: Partial<PerformanceScanInfo>) => {
      setPerformanceScanInfo((prev) => ({ ...prev, ...info }));
    }
  );

  return {
    setSmartPerformanceScanInfo,
    smartPerformanceScanInfo: performanceScanInfo,
    state,
  };
};

export {
  type SubscribeType,
  useSmartServicesProvider,
  useSmartServiceSubscribe,
};
