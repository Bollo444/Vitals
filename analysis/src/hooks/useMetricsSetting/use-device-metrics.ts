import { sendMetricPreferencesContract } from '@vantage/core-bridge';
import { useMemoizedFn, useMount } from 'ahooks';
import { useState } from 'react';

export const useDeviceMetrics = () => {
  const [deviceMetricsSettings, setDeviceMetricsSettings] = useState({
    available: false,
    state: false,
  });

  useMount(() => {
    getDeviceMetrics();
  });

  const getDeviceMetrics = useMemoizedFn(() =>
    sendMetricPreferencesContract('Get-AppMetricCollectionSetting', {
      app: {
        id: 'com.lenovo.LDI',
      },
      lang: 'en',
    })
      .then((setting) => {
        const result = (
          setting?.app?.metricCollectionState || ''
        ).toLowerCase();
        const available = ['off', 'on'].includes(result);

        setDeviceMetricsSettings({
          available,
          state: result === 'on',
        });
      })
      .catch(() => {
        setDeviceMetricsSettings({ available: false, state: false });
      })
  );

  const setDeviceMetrics = useMemoizedFn((enable: boolean) =>
    sendMetricPreferencesContract('Set-AppMetricCollectionSettings', {
      app: {
        id: 'com.lenovo.LDI',
        metricCollectionState: enable ? 'on' : 'off',
      },
      lang: 'en',
    }).catch(() => {
      setDeviceMetricsSettings({ ...deviceMetricsSettings, state: !enable });
    })
  );

  const setupWithDeviceMetricsOption = useMemoizedFn((enable: boolean) => {
    setDeviceMetricsSettings({ ...deviceMetricsSettings, state: enable });
    setDeviceMetrics(enable);
  });

  return {
    deviceMetricsSettings,
    setupWithDeviceMetricsOption,
  };
};
