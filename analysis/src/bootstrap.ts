/* eslint-disable react-hooks/rules-of-hooks */

import type { Global } from '@contexts/global';

import { AutoLaunchCacheState } from '@pages/preference/use-auto-launch';
import {
  getDeviceTags,
  getHypotheses,
  getRegistryKey,
  getSystemInfo,
} from '@vantage/core-bridge';
import {
  createDatadogRUM,
  createLocalForageStorage,
  Storage,
  useCachedRequest,
} from '@vantage/core-hooks';
import { camelCase } from 'es-toolkit/compat';
import { isUndefined } from 'es-toolkit/predicate';

import { initI18n } from './i18n';
import { createMfHost } from './module-federation';

const loadEssentials = () => {
  return Promise.all([
    useCachedRequest(getSystemInfo(), {
      cacheKey: 'getSystemInfo',
      omitKeys: ['hw.serialnumber'],
    }),
    useCachedRequest(getHypotheses(), { cacheKey: 'getHypotheses' }),
  ]).then(async ([[info, prevInfo], [hyp, prevHyp]]) => {
    return {
      hyp,
      info,
      prevHyp,
      prevInfo,
    };
  });
};

const handleCacheMigration = async (cache: Storage) => {
  const { items, store } = cache;
  const clearCaches = (caches: string[]) =>
    caches.forEach((key) => {
      items.delete(key);
      store.removeItem(key);
    });
  const _menuCacheUpgradedKey = '_menuCacheUpgraded';
  const menuCacheUpgraded = items.get(_menuCacheUpgradedKey) as boolean;
  if (!menuCacheUpgraded) {
    const clearCacheKeys: string[] = [
      '[LocalStorageKey] BiosAssistant',
      '[LocalStorageKey] IsSmartAssistSupported',
      '[LocalStorageKey] SecurityWifiSecurityCap',
      '[LocalStorageKey] SmartLockPartsCap',
      '[LocalStorageKey] SmartPerformancePartsCap',
    ];
    clearCaches(clearCacheKeys);
    store.setItem(_menuCacheUpgradedKey, true);
  }

  clearCaches([
    '[LocalStorageKey] HadRunApp',
    '[LocalStorageKey] DeviceInfoCard',
  ]);

  const KEY = '[LocalStorageKey] StartupAutoLaunchToggle';
  const autoLaunchUpgraded = items.has(KEY);
  if (!autoLaunchUpgraded) {
    const legacyCache = items.get('VantageExperienceCache');
    const previous = (legacyCache as Record<string, unknown>)?.[
      KEY
    ] as AutoLaunchCacheState;
    const initial = {
      isDirty: isUndefined(previous)
        ? false
        : isUndefined(previous.isDirty)
          ? true
          : previous.isDirty,
      toggleValue: previous?.toggleValue ?? false,
    };
    store.setItem(KEY, initial);
  }

  const SURVEY_KEY = '[LocalStorageKey] Survey';
  const surveyCache: null | SurveyCacheInfo = items.get(SURVEY_KEY);
  if (surveyCache && 'fill_time' in surveyCache) {
    surveyCache.fillTime = surveyCache.fill_time as string;
    delete surveyCache.fill_time;
    surveyCache.type = camelCase(surveyCache.type) as typeof surveyCache.type;
    if ('questions' in surveyCache) {
      if (surveyCache.questions) {
        const { osat, why_osat } = surveyCache.questions as Record<
          string,
          string
        >;
        surveyCache.formData = {
          osat: osat,
          why_osat: why_osat,
        };
      }
      delete surveyCache.questions;
    }
    surveyCache.forstaUrl = import.meta.env['PUBLIC_FORSTA_SURVEY'];
    store.setItem(SURVEY_KEY, { ...surveyCache });
  }

  return cache;
};

const initRUM = (info: SystemInfo, hyp: Global['hyp']) => {
  const sampleRate =
    (hyp['DatadogRumSessionSampleRate'] as undefined | { default: number })
      ?.default ?? import.meta.env.PUBLIC_DATADOG_RUM_SESSION_SAMPLE_RATE;

  return createDatadogRUM({
    applicationId: import.meta.env.PUBLIC_DATADOG_RUM_APPLICATION_ID,
    clientToken: import.meta.env.PUBLIC_DATADOG_RUM_CLIENT_TOKEN,
    service: import.meta.env.PUBLIC_DATADOG_RUM_SERVICE,
    sessionSampleRate: sampleRate,
    user: {
      id: info.hw.deviceId,
    },
    version: import.meta.env.PUBLIC_APP_VERSION,
  });
};

export const bootstrap = async () => {
  const essentials = await loadEssentials();
  const { hyp, info } = essentials;

  const [cache, [tags, prevTags], routeCapabilities, i18n, mfHost] =
    await Promise.all([
      useCachedRequest(createLocalForageStorage('VantageExperience'), {
        cacheKey: 'getCachedValues',
      }).then(([cache]) => cache),
      useCachedRequest(getDeviceTags(), { cacheKey: 'getDeviceTags' }),
      useCachedRequest(
        getRegistryKey(
          'HKEY_CURRENT_USER\\SOFTWARE\\Lenovo\\VantageService\\Routes\\Capability'
        ),
        { cacheKey: 'getRouteCapability' }
      )
        .then(([res]) =>
          res.keyList.slice(1).map((reg) => {
            const segments = reg.location.split('\\');
            return {
              caps: reg.keyChildren.reduce(
                (acc, item) => ({ ...acc, [item.name]: item.value === '1' }),
                {}
              ) as Partial<Record<RouteID, boolean>>,
              subApp: segments[segments.length - 1] as SubAppName,
            };
          })
        )
        .catch(() => []),
      initI18n(info.os.locale),
      createMfHost(
        hyp['MfRemotesSettings'] ?? {
          flagsSettings: null,
          remotes: [],
        }
      ),
    ]);

  handleCacheMigration(cache);
  const rum = initRUM(info, hyp);

  return {
    ...essentials,
    cache,
    i18n,
    mfHost,
    prevTags,
    routeCapabilities,
    rum,
    tags,
  };
};
