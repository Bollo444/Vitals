import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { GlobalContext } from '@contexts/global';
import { IAPServicesContext } from '@contexts/iap-services';
import { LoginContext } from '@contexts/lenovo-id';
import { useLogger } from '@hooks/useLogger';
import { useNavigate } from '@hooks/useNavigate';
import { useSanitizeUrl, useWinRTNetwork } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import axios from 'axios';
import dayjs from 'dayjs';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface LegacyOrderDataType {
  [key: string]: any;
  currentTime: string;
  dataType: string;
  expiredTime: string;
  releaseDate: string;
  status: OrderStatusType;
}

export type OrderStatusType =
  | ''
  | 'ACTIVATED'
  | 'NOTACTIVATED'
  | 'NOTPURCHASED';

export const useIdentity = () => {
  const logger = useLogger();
  const { hyp, info } = useContext(GlobalContext);
  const { t } = useTranslation();
  const { products, subscriptions } = useContext(IAPServicesContext);
  const { online } = useWinRTNetwork();
  const iapServiceEnabled = (
    (hyp['IAPService'] as {
      enabled: boolean;
    }) ?? { enabled: false }
  ).enabled;
  const sanitizeUrl = useSanitizeUrl();
  const { userName } = useContext(LoginContext);
  const [legacyOrderStatus, setLegacyOrderStatus] =
    useState<OrderStatusType>('');
  const navigate = useNavigate();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;

  const onPrimaryClick = () => {
    navigate('/support/identity', {
      state: { search: '?action=trynow' },
    });
  };

  const onSecondaryClick = () => {
    navigate('/support/identity');
  };

  useItemLoadStatus('f', 'IdentityCard');

  const getCurrentOrder = (
    orderList: LegacyOrderDataType[]
  ): LegacyOrderDataType => {
    // first, if there are have "summary" fields in the order list
    let validOrderList = orderList.filter((order: LegacyOrderDataType) => {
      return order.dataType?.toUpperCase() === 'SUMMARY';
    });

    // then, if there are no "summary" fields in the order list,
    if (!validOrderList?.length) {
      validOrderList = orderList.filter((item: LegacyOrderDataType) => {
        return new Date(item.releaseDate) < new Date(item.currentTime);
      });
    }

    // last, if there are the orderType is "Subscription", we still need to check the subscriptionStatus is "active".
    validOrderList = validOrderList
      ?.filter((item: LegacyOrderDataType) => {
        const {
          currentTime,
          dataType,
          expiredTime,
          nowTime,
          orderType,
          products,
        } = item;
        const _currentTime =
          dataType?.toUpperCase() === 'SUMMARY' ? nowTime : currentTime;
        if (orderType?.toUpperCase() === 'SUBSCRIPTION') {
          // subscriptionStatus should be "Active, Cancel, Cancellation, Suspend, Blocked, Unblocked, Terminated, Processing"
          return (
            new Date(expiredTime) > new Date(_currentTime) &&
            ['ACTIVE', 'PROCESSING'].includes(
              products[0]?.subscriptionStatus?.toUpperCase()
            )
          );
        } else {
          return new Date(expiredTime) > new Date(_currentTime);
        }
      })
      .sort((item1: LegacyOrderDataType, item2: LegacyOrderDataType) => {
        return (
          new Date(item2.expiredTime).getTime() -
          new Date(item1.expiredTime).getTime()
        );
      });

    return validOrderList?.[0];
  };

  const params = {
    lenovoId: userName,
    serialNumber: info.hw.serialnumber,
    source: 'COMPANION',
  };

  const getLegacyLIAAciveStatus = useMemoizedFn(async () => {
    const request = sanitizeUrl(
      `${apiRoot}/api/v4/upsell/identityadvisor/getorders?${new URLSearchParams(params).toString()}`
    );

    if (!userName) return;

    return axios(request, { headers: { source: 'COMPANION' }, method: 'GET' })
      .then((res) => {
        if (res?.data) {
          const currentOrder = getCurrentOrder(res.data.data);
          const status = currentOrder?.status || 'NOTPURCHASED';
          logger.info(
            `useOrderStatus getOrderStatusRequest: response successfully! status is ${status}`
          );
          setLegacyOrderStatus(status);
        }
      })
      .catch((error) => {
        logger.info(error);
        return {};
      });
  });

  const orderStatus: OrderStatusType = useMemo(() => {
    if (!subscriptions || !products) return '';

    const product = products.find(
      (product) => product.partnerId === import.meta.env.PUBLIC_IAP_PARTNER_ID
    );
    if (!product) return '';

    const orderList = subscriptions
      .filter(
        (i) =>
          i.source !== import.meta.env.PUBLIC_IAP_APP_NAME ||
          i.priceId === product.id
      )
      .filter(
        (i) =>
          dayjs(i.startDate) <= dayjs(i.currentDate) &&
          dayjs(i.endDate) >= dayjs()
      );

    return orderList[`${Number(import.meta.env.PUBLIC_IAP_SUBSCRIPTION_ORDER)}`]
      ? 'ACTIVATED'
      : 'NOTPURCHASED';
  }, [subscriptions, products]);

  const orderStatusFinal = iapServiceEnabled ? orderStatus : legacyOrderStatus;
  const transKey =
    orderStatusFinal === 'NOTACTIVATED'
      ? 'smartLock.activate'
      : 'identity.tryNow';

  const defaultPrimaryButton = {
    'aria-label': t('a11y.' + transKey, {
      productName: 'Lenovo Identity Advisor',
    }),
    'data-dd-action-name': t(transKey, { lng: 'en' }) + ' on identity card',
    disabled: !online,
    id:
      orderStatusFinal === 'NOTACTIVATED'
        ? 'identity-activateButton'
        : 'identity-tryNowV2Button',
    onClick: onPrimaryClick,
    title: t(transKey),
    transProps: {
      i18nKey: transKey,
    },
  };

  const defaultSecondaryButton = {
    'aria-label': t('a11y.identity.learnMore'),
    'data-dd-action-name':
      t('learnMoreSentenceCase', { lng: 'en' }) + ' on identity card',
    id: 'identity-learnMoreButton',
    onClick: onSecondaryClick,
    title: t('learnMoreSentenceCase'),
    transProps: {
      i18nKey: 'learnMoreSentenceCase',
    },
  };

  useEffect(() => {
    if (iapServiceEnabled) {
      return;
    }

    getLegacyLIAAciveStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName]);

  return {
    defaultPrimaryButton,
    defaultSecondaryButton,
    onPrimaryClick,
    onSecondaryClick,
    orderStatus: orderStatusFinal,
  };
};
