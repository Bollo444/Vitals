import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { ROUTER_MAP } from '@root/src/routes/config';
import { safeJsonParse, sendAddinSettingContract } from '@vantage/core-bridge';
import {
  useExternal,
  useLatest,
  useMemoizedFn,
  useMount,
  useUpdateEffect,
} from 'ahooks';
import { useContext, useEffect, useRef, useState } from 'react';

const LenovoIDTokenType = {
  WUST: 'WUST',
};

interface LenovoIDToken {
  token: string;
  type: string;
}

interface MarketplaceInitializeProps {
  clientId: string;
  country: string;
  locale: string;
  nonce: string;
  orgId?: string;
  origin: string;
  timestamp: number;
  token?: LenovoIDToken;
}

interface MarketplaceKeycloakApi {
  logout: () => Promise<void>;
}

interface MarketplaceSDKInstance {
  keycloak: MarketplaceKeycloakApi;
  util: MarketplaceUtilApi;
}

interface MarketplaceServices {
  keycloakAuthService: MarketplaceKeycloakApi;
  marketplaceUtilService: MarketplaceUtilApi;
}

interface MarketplaceUtilApi {
  fetchActiveSubscriptions: () => Promise<ValhallaSubscription[]>;
  fetchProducts: () => Promise<ValhallaProduct[]>;
}

declare global {
  interface Window {
    MarketplaceSDK: {
      initialize: (
        props: MarketplaceInitializeProps
      ) => Promise<MarketplaceSDKInstance>;
      reset: () => void;
    };
  }
}

const useCache = () => {
  const paramsContent = {
    Component: 'VantageIAPFeature',
    UserName: 'VantageWebApp',
  };
  const saveItemToCache = (key: string, value: unknown) =>
    sendAddinSettingContract('WriteSetting', {
      ...paramsContent,
      Key: key,
      Value: JSON.stringify(value),
    });

  const getCachedItem = (key: string) =>
    sendAddinSettingContract('ReadSetting', {
      ...paramsContent,
      Key: key,
    }).then((result) =>
      safeJsonParse(result?.Value as unknown as string, null)
    );

  return {
    getCachedItem,
    saveItemToCache,
  };
};

export const useIAPServices = () => {
  const { hyp } = useContext(GlobalContext);
  const iapServiceEnabled = (
    (hyp['IAPService'] as {
      enabled: boolean;
    }) ?? { enabled: false }
  ).enabled;
  const { accessToken, isLoggedIn, userGuid } = useContext(LoginContext);
  const { getCachedItem, saveItemToCache } = useCache();
  const isLIAAvailable =
    ROUTER_MAP?.['LenovoIdentityAdvisor'].disabled === false;
  const [products, setProducts] = useState<null | ValhallaProduct[]>(null);
  const [subscriptions, setSubscriptions] = useState<
    null | ValhallaSubscription[]
  >(null);

  const productsRef = useLatest(products);
  const subscriptionsRef = useLatest(subscriptions);

  const WIDGET_SCRIPT_URL = `${import.meta.env.PUBLIC_LTC_API_ROOT}/core/catalog/v1/public/payment/widget`;

  const IAP_LOCALE_MAP: Record<string, string> = {
    US: 'en_US',
  };

  const status = useExternal(
    isLIAAvailable && iapServiceEnabled ? WIDGET_SCRIPT_URL : undefined,
    {
      js: {
        async: true,
        id: 'iap-widget-script',
        type: 'text/javascript',
      },
      type: 'js',
    }
  );
  const loaded = status === 'ready';
  const [retryKey, setRetryKey] = useState(0);

  const initializationRef = useRef<null | {
    accessToken: string;
    sdk: Promise<MarketplaceServices | null>;
    userGuid: string;
  }>(null);

  const getServices = useMemoizedFn((): Promise<MarketplaceServices | null> => {
    const sdk = window.MarketplaceSDK;

    if (!loaded || !userGuid || !sdk) {
      return Promise.resolve(null);
    }

    if (
      initializationRef.current?.userGuid === userGuid &&
      initializationRef.current?.accessToken === accessToken
    ) {
      return initializationRef.current.sdk;
    }

    sdk.reset();

    const timestamp = Date.now();
    const nonce = crypto.randomUUID();
    const origin = window.location.origin;
    const clientId = import.meta.env.PUBLIC_IAP_CLIENT_ID;
    const token: LenovoIDToken = {
      token: accessToken,
      type: LenovoIDTokenType.WUST,
    };

    const promise = sdk
      .initialize({
        clientId,
        country: 'US',
        locale: IAP_LOCALE_MAP['US'],
        nonce,
        origin,
        timestamp,
        token,
      })
      .then((initializedSdk) => ({
        keycloakAuthService: initializedSdk.keycloak,
        marketplaceUtilService: initializedSdk.util,
      }))
      .catch(() => {
        initializationRef.current = null;
        sdk.reset();
        return null;
      });

    initializationRef.current = { accessToken, sdk: promise, userGuid };
    return promise;
  });

  useEffect(() => {
    const SCRIPT_TIMEOUT = 1000;
    const SCRIPT_MAX_RETRY = 3;

    if (status === 'error') {
      if (retryKey < SCRIPT_MAX_RETRY) {
        const timer = setTimeout(() => {
          const script = document.getElementById('iap-widget-script');
          if (script) script.remove();
          setRetryKey((prev) => prev + 1);
        }, SCRIPT_TIMEOUT);

        return () => clearTimeout(timer);
      }
    }
  }, [status, retryKey]);

  const fetchProducts = async () => {
    const services = await getServices();
    if (!services) return null;

    return services.marketplaceUtilService
      .fetchProducts()
      .then((products: ValhallaProduct[]) => {
        setProducts(products);
        saveItemToCache('VantageProductsResponse', products);
        return products;
      });
  };

  const fetchActiveSubscriptions = async () => {
    const services = await getServices();
    if (!services) return null;

    return services.marketplaceUtilService
      .fetchActiveSubscriptions()
      .then((subscription: ValhallaSubscription[]) => {
        setSubscriptions(subscription);
        saveItemToCache('VantageSubscriptionResponse', subscription);
        return subscription;
      });
  };

  const fetchWithTimeoutAndSave = async <T>(
    fetchPromise: Promise<T>,
    fallbackValue: T,
    storageKey: string
  ) => {
    const API_TIMEOUT = 3000;

    const result = await Promise.race([
      fetchPromise.catch(() => fallbackValue),
      new Promise<T>((resolve) => {
        setTimeout(() => resolve(fallbackValue), API_TIMEOUT);
      }),
    ]);

    sessionStorage.setItem(storageKey, JSON.stringify(result));
  };

  useEffect(() => {
    if (!loaded || !userGuid) {
      return;
    }

    fetchWithTimeoutAndSave(
      fetchProducts(),
      productsRef.current,
      '[SessionStorageKey] VantageProductsResponse'
    );

    fetchWithTimeoutAndSave(
      fetchActiveSubscriptions(),
      subscriptionsRef.current,
      '[SessionStorageKey] VantageSubscriptionResponse'
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, userGuid]);

  useMount(() => {
    getCachedItem('VantageProductsResponse').then((cachedProducts) => {
      if (cachedProducts) {
        setProducts(cachedProducts as ValhallaProduct[]);
      }
    });
    getCachedItem('VantageSubscriptionResponse').then((cachedSubscriptions) => {
      if (cachedSubscriptions) {
        setSubscriptions(cachedSubscriptions as ValhallaSubscription[]);
      }
    });
  });

  useUpdateEffect(() => {
    if (isLoggedIn) {
      return;
    }
    setProducts(null);
    setSubscriptions(null);
    saveItemToCache('VantageProductsResponse', null);
    saveItemToCache('VantageSubscriptionResponse', null);
    sessionStorage.setItem(
      '[SessionStorageKey] VantageProductsResponse',
      'null'
    );
    sessionStorage.setItem(
      '[SessionStorageKey] VantageSubscriptionResponse',
      'null'
    );

    const logoutIAP = async () => {
      try {
        if (initializationRef.current) {
          const services = await initializationRef.current.sdk;
          await services?.keycloakAuthService.logout();
        }
      } finally {
        window.MarketplaceSDK?.reset();
        initializationRef.current = null;
      }
    };

    logoutIAP();
  }, [isLoggedIn]);

  return {
    fetchActiveSubscriptions,
    fetchProducts,
    products,
    subscriptions,
  };
};
