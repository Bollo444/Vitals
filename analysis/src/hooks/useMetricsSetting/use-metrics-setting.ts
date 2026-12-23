import { LazyTelemetryContext } from '@contexts/lazy-telemetry';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import {
  evalDeviceFilter,
  getExternalMetricsSettings,
  sendMetricPreferencesContract,
} from '@vantage/core-bridge';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { noop } from 'es-toolkit/function';
import { useContext, useEffect, useMemo, useState } from 'react';

import query from './metrics.json';

export const useMetricsSetting = () => {
  const { setDelay } = useContext(LazyTelemetryContext);

  const [externalAppMetricsState, setExternalAppMetricsState] = useState(false);
  const [metricsDefaultState, setMetricsDefaultState] = useState(false);
  const [userDeterminePrivacy, setUserDeterminePrivacy] = useLocalForageState(
    '[LocalStorageKey] UserDeterminePrivacy',
    false
  );
  const [addinMetricsState, setAddinMetricsState] = useState(false);
  const privacyPolicy = useMemo(
    () => (userDeterminePrivacy ? addinMetricsState : metricsDefaultState),
    [addinMetricsState, userDeterminePrivacy, metricsDefaultState]
  );

  useMount(() => {
    getExternalSettings();
    getMetricsDefaultState();
    getAddinSetting();
  });

  useEffect(() => {
    if (!userDeterminePrivacy && externalAppMetricsState) {
      setAddinMetricsState(externalAppMetricsState);
    }
  }, [externalAppMetricsState, userDeterminePrivacy]);

  const getMetricsDefaultState = useMemoizedFn(async () => {
    evalDeviceFilter(JSON.stringify(query))
      .then((result: boolean) => setMetricsDefaultState(result))
      .catch(() => setMetricsDefaultState(false));
  });

  const getExternalSettings = useMemoizedFn(async () => {
    const result: {
      deviceMetricsSettings: string;
      freMetricsSettings: string;
    } = await getExternalMetricsSettings().catch(noop);
    setExternalAppMetricsState(
      String(result?.deviceMetricsSettings).toLowerCase() === 'enabled' ||
        String(result?.freMetricsSettings).toLowerCase() === 'enabled'
    );
  });

  const getAddinSetting = useMemoizedFn(async () =>
    sendMetricPreferencesContract('Get-AppMetricCollectionSetting', {
      app: {
        id: 'com.lenovo.companion',
      },
    })
      .then((setting) => {
        setAddinMetricsState(setting?.app?.metricCollectionState === 'on');
      })
      .catch(() => {
        setAddinMetricsState(false);
      })
  );

  const setAddinSetting = useMemoizedFn(async (enalbe: boolean) => {
    sendMetricPreferencesContract('Set-AppMetricCollectionSettings', {
      app: {
        id: 'com.lenovo.companion',
        metricCollectionState: enalbe ? 'on' : 'off',
      },
    }).catch(noop);
    setDelay();
  });

  useUpdateEffect(() => {
    // @ts-ignore todo shim types
    new window.VantageShellExtension.MetricsClient().setMetricsEnabled(
      addinMetricsState
    );
    setAddinSetting(addinMetricsState);
    // setMetricsEnabledInAllSubApp
    for (const subApp of container.getSubAppInfoList()) {
      const payload = { metricsEnabled: addinMetricsState };
      container.send(subApp.name, 'metricsEnabled', payload);
    }
  }, [addinMetricsState]);

  const setupWithUserMetricsOption = useMemoizedFn((enable: boolean) => {
    setUserDeterminePrivacy(true);
    setAddinMetricsState(enable);
  });

  return {
    addinMetricsState,
    externalAppMetricsState,
    privacyPolicy,
    setupWithUserMetricsOption,
  };
};
