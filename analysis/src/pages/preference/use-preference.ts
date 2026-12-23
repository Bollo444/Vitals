import { useSendAppEvent } from '@components/app-event';
import { useLenovoServiceBridge } from '@components/welcome/use-lenovo-service-bridge';
import { useDarkMode } from '@hooks/useDarkMode';
import { useDeviceMetrics, useMetricsSetting } from '@hooks/useMetricsSetting';
import { useColorScheme } from '@vantage/ampersand-ui';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import { mapValues } from 'es-toolkit/object';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAutoLaunch } from './use-auto-launch';
import { useGpuAcceleration } from './use-gpu-acceleration';
import { useMessaging } from './use-messaging';
import { useNotification } from './use-notification';

export interface SettingItem {
  available: boolean;
  status: boolean;
}
type PreferenceStateDefinition = [
  string,
  string,
  string,
  (event: React.ChangeEvent<HTMLInputElement>) => void,
][];

export const usePreference = () => {
  const { t } = useTranslation();
  const { mode, setMode } = useColorScheme();
  const {
    actionTriggered,
    appFeatures,
    available,
    marketing,
    marketingMessagesEnabled,
    setActionTriggered,
    setAppFeatures,
    setMarketing,
  } = useMessaging();

  const { lsbState, setLsbStatus } = useLenovoServiceBridge();
  const [lsb, setLsb] = useState(lsbState);
  const {
    available: autoLaunchAvailable,
    setAutoLaunch: setAutoLaunchState,
    state: autoLaunchState,
  } = useAutoLaunch();

  const {
    available: gpuAccelerationAvailable,
    onToggle: onToggleGpuAcceleration,
    state: gpuAccelerationState,
  } = useGpuAcceleration();

  const { disturb, setDisturb } = useNotification();
  const { addinMetricsState, setupWithUserMetricsOption } = useMetricsSetting();
  const { deviceMetricsSettings, setupWithDeviceMetricsOption } =
    useDeviceMetrics();

  const { enabled } = useDarkMode();
  const [cache, setCache] = useLocalForageState<{
    notificationCenters: SettingItem[];
    notifications: SettingItem[];
    others: SettingItem[];
  }>('[LocalStorageKey] PreferenceState', {
    notificationCenters: [],
    notifications: [],
    others: [],
  });

  const sendAppEvent = useSendAppEvent();
  const theme: [
    string,
    string,
    string,
    (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void,
  ][] = enabled
    ? [
        [
          'light',
          'preference.theme.light',
          '',
          (_, checked) => {
            if (checked) {
              setMode('light');
            }
          },
        ],
        [
          'dark',
          'preference.theme.dark',
          '',
          (_, checked) => {
            if (checked) {
              setMode('dark');
            }
          },
        ],
        [
          'system',
          'preference.theme.system',
          '',
          (_, checked) => {
            if (checked) {
              setMode('system');
            }
          },
        ],
      ]
    : [];

  const notifications: PreferenceStateDefinition = [
    [
      'appFeatures',
      'preference.appFeatures.title',
      t('preference.appFeatures.desc'),
      (event) => {
        setAppFeatures(event.target.checked);
        sendUpdateEvent({
          af: [available, event.target.checked],
        });
      },
    ],
    [
      'marketing',
      'preference.marketing.title',
      t('preference.marketing.desc'),
      (event) => {
        setMarketing(event.target.checked);
        sendUpdateEvent({
          mk: [available, event.target.checked],
        });
      },
    ],
    [
      'actionTriggered',
      'preference.actionTriggered.title',
      t('preference.actionTriggered.desc'),
      (event) => {
        setActionTriggered(event.target.checked);
        sendUpdateEvent({
          at: [available, event.target.checked],
        });
      },
    ],
  ];

  const others: PreferenceStateDefinition = [
    [
      'vantageUsageStatistics',
      'preference.usageStatistics.title',
      t('preference.usageStatistics.desc'),
      (event) => {
        setupWithUserMetricsOption(event.target.checked);
        sendUpdateEvent({
          m: [true, event.target.checked],
        });
      },
    ],
    [
      'lenovoServiceBridge',
      'preference.lsb.title',
      t('preference.lsb.desc'),
      (event) => {
        setLsb({ available: lsb.available, status: event.target.checked });
        setLsbStatus(event.target.checked);
        sendUpdateEvent({
          lsb: [lsb.available, event.target.checked],
        });
      },
    ],
    [
      'lenovoDeviceStatistics',
      'preference.deviceStatistics.title',
      t('preference.deviceStatistics.desc'),
      (event) => {
        setupWithDeviceMetricsOption(event.target.checked);
        sendUpdateEvent({
          dm: [deviceMetricsSettings.available, event.target.checked],
        });
      },
    ],
    [
      'startupBehavior',
      'preference.startup.title',
      t('preference.startup.desc'),
      (event) => {
        setAutoLaunchState(event.target.checked);
        sendUpdateEvent({
          al: [autoLaunchAvailable, event.target.checked],
        });
      },
    ],
    [
      'gpuAcceleration',
      'preference.gpuAcceleration.title',
      t('preference.gpuAcceleration.desc'),
      (event) => {
        onToggleGpuAcceleration(event.target.checked);
        sendUpdateEvent({
          ga: [gpuAccelerationAvailable, event.target.checked],
        });
      },
    ],
  ];

  const notificationCenters: PreferenceStateDefinition = [
    [
      'doNotDisturb',
      'preference.donotDisturb.title',
      t('preference.donotDisturb.desc'),
      (event) => {
        setDisturb({
          ...disturb,
          state: !event.target.checked,
        });
        sendUpdateEvent({
          dd: [disturb.available, event.target.checked],
        });
      },
    ],
  ];

  const preferenceState = useMemo(() => {
    const stateDefinition: Record<string, PreferenceStateDefinition> = {
      notificationCenters,
      notifications,
      others,
    };

    return mapValues(
      {
        notificationCenters: [],
        notifications: [],
        others: [],
        ...cache,
      },
      (items: SettingItem[], key: string) => {
        return items.slice(0, stateDefinition[key].length);
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cache]);

  const sendUpdateEvent = useMemoizedFn(
    (val: Record<string, [boolean, boolean]>) => {
      sendAppEvent({
        payload: {
          parent: 'PreferencePage',
          settings: val,
        },
        type: 'setting-update',
      });
    }
  );

  useEffect(() => {
    setLsb(lsbState);
  }, [lsbState]);

  useUpdateEffect(() => {
    setCache({
      notificationCenters: [
        {
          available: disturb.available,
          status: !disturb.state,
        },
      ],
      notifications: [
        {
          available,
          status: appFeatures,
        },
        {
          available: available && marketingMessagesEnabled,
          status: marketing,
        },
        {
          available,
          status: actionTriggered,
        },
      ],
      others: [
        {
          available: true,
          status: addinMetricsState,
        },
        {
          available: lsb.available,
          status: lsb.status,
        },
        {
          available: deviceMetricsSettings.available,
          status: deviceMetricsSettings.state,
        },
        {
          available: autoLaunchAvailable,
          status: autoLaunchState!.toggleValue,
        },
        {
          available: gpuAccelerationAvailable,
          status: gpuAccelerationState,
        },
      ],
    });
  }, [
    mode,
    actionTriggered,
    appFeatures,
    available,
    marketing,
    autoLaunchAvailable,
    autoLaunchState,
    gpuAccelerationState,
    gpuAccelerationAvailable,
    deviceMetricsSettings.available,
    deviceMetricsSettings.state,
    lsb.available,
    lsb.status,
    addinMetricsState,
    disturb,
  ]);

  useUpdateEffect(() => {
    sendUpdateEvent({ [`${mode}`]: [true, true] });
  }, [mode]);

  return {
    mode,
    notificationCenters,
    notifications,
    others,
    preferenceState,
    theme,
  };
};
