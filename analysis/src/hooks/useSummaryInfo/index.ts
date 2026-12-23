import { GlobalContext } from '@contexts/global';
import {
  BatteryWarrantyInfo,
  ResponseWarrantyDataType,
  SubscribeType,
  SummaryInfo,
  SummaryInfoContext,
} from '@contexts/summary-info';
import { useLogger } from '@hooks/useLogger';
import { createSHA, useSanitizeUrl } from '@vantage/core-hooks';
import { useCreation, useMemoizedFn, useRequest } from 'ahooks';
import axios from 'axios';
import dayjs from 'dayjs';
import { pick } from 'es-toolkit/object';
import { isString } from 'es-toolkit/predicate';
import { trim } from 'es-toolkit/string';
import { useContext, useState } from 'react';

export interface OrderDataType {
  currentTime: string;
  dataType: string;
  expiredTime: string;
  nowTime: string;
  orderType: 'SUBSCRIPTION' | 'SUMMARY';
  products: ProductType[];
  releaseDate: string;
  status: string;
}
interface OptionsType {
  onSuccess?: (data: SummaryDataType) => boolean;
  params: Record<string, string>;
  path: string;
}

interface ProductType {
  billingCycle: string;
  productType: string;
  subscriptionStatus: string;
  subscriptionTerm: string;
  warrantyEndDate: string;
  warrantyStartDate: string;
}

interface SummaryData {
  code: number;
  costMillis: number;
  data: SummaryDataType;
  msg: { desc: string; value: null | string };
  requestId: string;
  responseHost: string;
}
interface SummaryDataType {
  BatteryWarranty: BatteryWarrantyInfo;
  SmartLock: OrderDataType[];
  SmartPerformance: OrderDataType[];
  WarrantyInfo: ResponseWarrantyDataType;
}

const checkPerformanceSubscribing = (orderList: OrderDataType[]): boolean => {
  let validOrderList: OrderDataType[] = [];
  if (orderList.length > 0) {
    validOrderList = orderList.filter(
      (item: OrderDataType) =>
        isString(item.dataType) && item.dataType.toUpperCase() === 'SUMMARY'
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
      if (isString(orderType) && orderType.toUpperCase() === 'SUBSCRIPTION') {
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

export const useSummaryInfo = () => {
  const logger = useLogger();
  const { info } = useContext(GlobalContext);
  const sha256 = createSHA();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const sanitizeUrl = useSanitizeUrl();
  const { eventEmitter } = useContext(SummaryInfoContext);
  const [summaryInfo, setSummaryInfo] = useState<SummaryInfo>({
    batteryWarrantyInfo: null,
    smartLockSubscribe: null,
    smartPerformanceOrder: null,
    smartPerformanceSubscribe: null,
    warrantyData: null,
  });
  const [firstRequest, setFirstRequest] = useState(true);
  const [requesting, setRequesting] = useState(true);
  const serviceLangMap = new Map([
    ['pt', 'pt-pt'],
    ['pt-br', 'pt'],
    ['zh-hant', 'zh'],
  ]);
  const requestParams = useCreation(() => {
    return {
      params: {
        clientTag: 'Vantage',
        geo: info.os.country.toLowerCase(),
        hash: 'C5BD476A-CF2F-4126-B001-DDA7B960C069',
        language:
          (
            serviceLangMap.get(info.os.locale) || info.os.locale
          ).toLowerCase() ?? 'en',
        lenovoId: '',
        mtm: info.hw.mtm,
        serialNumber: trim(info.hw.serialnumber),
        soh: '90',
        source: 'COMPANION',
      },
      path: '/api/v4/upsell/vantage/summary',
    };
  }, [info]);

  const requestGet = useMemoizedFn(
    (path: string, params: Record<string, string>): Promise<SummaryData> => {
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
          logger.error(error);
          return {};
        });
    }
  );

  const updateHash = useMemoizedFn(async (params: Record<string, string>) => {
    const _hash = await sha256(
      info.hw.serialnumber + info.hw.mtm + window.btoa(params.hash)
    );
    params.hash = _hash;
    return params;
  });

  const validPerformanceOrder = (
    orderList: OrderDataType[]
  ): null | OrderDataType => {
    let validOrder: null | OrderDataType = null;
    if (orderList?.length > 0) {
      const summaryOrders = orderList.filter(
        (item: OrderDataType) =>
          isString(item.dataType) && item.dataType.toUpperCase() === 'SUMMARY'
      );
      if (summaryOrders.length > 0) {
        validOrder = summaryOrders[0];
      } else {
        validOrder = orderList
          .filter((item: OrderDataType) =>
            dayjs(item.releaseDate).isBefore(dayjs(item.currentTime))
          )
          .sort((item1: OrderDataType, item2: OrderDataType) =>
            dayjs(item2.expiredTime).diff(dayjs(item1.expiredTime))
          )[0];
      }
    }
    return validOrder;
  };

  const getSummaryInfo = useMemoizedFn(
    async ({ params, path }: OptionsType): Promise<SummaryInfo> => {
      const _params = await updateHash(params);
      const res = await requestGet(path, _params);
      if (
        res.code === 0 &&
        res.data &&
        res.msg.desc.toLowerCase() === 'success'
      ) {
        const smartLockSubscribe: SubscribeType =
          res.data.SmartLock && res.data.SmartLock.length > 0
            ? checkLockSubscribing(res.data.SmartLock)
              ? 'Purchased'
              : 'Expire'
            : 'Not-Purchased';
        const smartPerformanceSubscribe: SubscribeType =
          res.data.SmartPerformance && res.data.SmartPerformance.length > 0
            ? checkPerformanceSubscribing(res.data.SmartPerformance)
              ? 'Purchased'
              : 'Expire'
            : 'Not-Purchased';
        const smartPerformanceOrder = validPerformanceOrder(
          res.data.SmartPerformance
        );
        return {
          batteryWarrantyInfo: res.data.BatteryWarranty,
          smartLockSubscribe: smartLockSubscribe,
          smartPerformanceOrder: smartPerformanceOrder,
          smartPerformanceSubscribe: smartPerformanceSubscribe,
          warrantyData: res.data.WarrantyInfo,
        } as SummaryInfo;
      } else {
        return {
          batteryWarrantyInfo: null,
          smartLockSubscribe: 'Not-Purchased',
          smartPerformanceOrder: null,
          smartPerformanceSubscribe: 'Not-Purchased',
          warrantyData: null,
        } as SummaryInfo;
      }
    }
  );

  const { runAsync: requestSummaryInfo } = useRequest(
    (params) => getSummaryInfo(params),
    {
      manual: true,
      onBefore: () => {
        setRequesting(true);
      },
      onFinally: () => {
        setRequesting(false);
      },
      onSuccess(data) {
        eventEmitter.emit({
          smartLockSubscribe: data.smartLockSubscribe,
          smartPerformanceSubscribe: data.smartPerformanceSubscribe,
        });
        setSummaryInfo(
          pick(data, [
            'batteryWarrantyInfo',
            'smartLockSubscribe',
            'smartPerformanceOrder',
            'smartPerformanceSubscribe',
            'warrantyData',
          ])
        );
      },
    }
  );

  return {
    eventEmitter,
    firstRequest,
    requesting,
    requestParams,
    requestSummaryInfo,
    setFirstRequest,
    setRequesting,
    setSummaryInfo,
    summaryInfo,
  };
};
