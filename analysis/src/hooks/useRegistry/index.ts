import type { SubApp } from '@hooks/useInitSubApp';

import { GlobalContext } from '@contexts/global';
import { RpcProvider } from '@vantage/worker-rpc';
import { useMount } from 'ahooks';
import { noop } from 'es-toolkit/function';
import { useContext, useMemo, useState } from 'react';

const SUB_APPS: SubApp[] = [
  {
    displayName: 'AI Lab',
    entryUrls: [
      '/ai/try-email-assistant',
      '/ai/try-file-assistant',
      '/ai/try-wallpaper',
      '/ai/email-assistant',
      '/ai/file-assistant',
      '/ai/wallpaper',
      '/ai',
    ],
    name: 'ai',
    nominalRoutes: [
      '/ai/try-email-assistant',
      '/ai/try-file-assistant',
      '/ai/try-wallpaper',
      '/ai/email-assistant',
      '/ai/file-assistant',
      '/ai/wallpaper',
      '/ai',
    ],
    page: 'ai',
    url: 'https://vantage.csw.lenovo.com/v1/web/ai/default/',
  },
  {
    displayName: 'Device Assistant',
    entryUrls: ['/device/device-assistant-entrance'],
    name: 'deviceassistantentrance',
    nominalRoutes: ['/device/device-assistant-entrance/file-assistant'],
    page: 'FileAssistant',
    url: 'https://vantage.csw.lenovo.com/v1/web/deviceassistantentrance/default/',
  },
  {
    displayName: 'Wallpaper',
    entryUrls: ['/wallpaper'],
    name: 'wallpaper',
    nominalRoutes: ['/wallpaper'],
    page: 'Wallpaper',
    url: 'https://vantage.csw.lenovo.com/v1/web/wallpaper/default/',
  },
  {
    displayName: 'Device Settings',
    entryUrls: ['/device/device-settings', '/device/high-density-battery'],
    isLegacy: false,
    isPreloadEnabled: false,
    name: 'rainbow',
    nominalRoutes: [
      '/device/device-settings',
      '/device/device-settings/advanced-settings',
      '/device/device-settings/modes',
      '/device/device-settings/power',
      '/device/device-settings/display-camera',
      '/device/device-settings/audio',
      '/device/device-settings/input-accessories',
      '/device/device-settings/gestures',
      '/device/device-settings/privacy-protection',
      '/device/device-settings/widgets',
      '/device/high-density-battery',
    ],
    page: 'settings',
    url: 'https://vantage.csw.lenovo.com/v1/web/rainbow/default/',
  },
  {
    displayName: 'Lenovo Identity Advisor',
    entryUrls: ['/support/identity'],
    name: 'identity',
    nominalRoutes: ['/support/identity'],
    page: 'identity',
    url: 'https://vantage.csw.lenovo.com/v1/web/identity/default/',
  },
  {
    displayName: 'Lenovo Smart Performance',
    entryUrls: ['/support/smart-performance', '/support/smart-utility'],
    isLegacy: false,
    name: 'performancev2',
    nominalRoutes: ['/support/smart-performance', '/support/smart-utility'],
    page: 'performance',
    url: 'https://vantage.csw.lenovo.com/v1/web/performancev2/default/',
  },
  {
    displayName: 'Machine Fix',
    entryUrls: ['/support/machinefix'],
    name: 'machinefix',
    nominalRoutes: ['/support/machinefix'],
    page: 'machinefix',
    url: 'https://vantage.csw.lenovo.com/v1/web/machinefix/default/',
  },
  {
    displayName: 'Lenovo Smart Lock',
    entryUrls: ['/support/smart-lock'],
    name: 'lockv2',
    nominalRoutes: ['/support/smart-lock'],
    page: 'lock',
    url: 'https://vantage.csw.lenovo.com/v1/web/lockv2/default/',
  },
  {
    displayName: 'Search',
    entryUrls: ['/search'],
    name: 'search',
    nominalRoutes: ['/search'],
    page: 'search',
    url: 'https://vantage.csw.lenovo.com/v1/web/search/default/',
  },
  {
    displayName: 'Gaming',
    entryUrls: ['/gaming'],
    name: 'miniGaming',
    nominalRoutes: [
      '/gaming',
      '/gaming/autoclose',
      '/gaming/ledlighting',
      '/gaming/lightingcustomize/*',
      '/gaming/macrokey',
      '/gaming/networkboost',
    ],
    page: 'miniGaming',
    url: 'https://vantage.csw.lenovo.com/v1/web/minigaming/default/',
  },
  {
    displayName: 'Security',
    entryUrls: ['/security/mysecurity', '/security/anti-virus'],
    name: 'security',
    nominalRoutes: ['/security/mysecurity', '/security/anti-virus'],
    page: 'security',
    url: 'https://vantage.csw.lenovo.com/v1/web/security/default/',
  },
  {
    displayName: 'Support Service',
    entryUrls: ['/support'],
    entryUrlsExcluded: [
      '/support/identity',
      '/support/smart-performance',
      '/support/smart-lock',
      '/support/smart-utility',
      '/support/machinefix',
    ],
    isLegacy: false,
    name: 'support',
    nominalRoutes: [
      '/support/support-services',
      '/support/how-to',
      '/support/warranty-upgrade',
      '/support/health-report',
      '/support/parts-support',
      '/support/parts-lookup',
      '/support/parts-offer',
    ],
    page: 'support',
    url: 'https://vantage.csw.lenovo.com/v1/web/supportv2/default/',
  },
  {
    displayName: 'System Update',
    entryUrls: ['/device/system-updates'],
    isLegacy: false,
    name: 'systemupdatev2',
    nominalRoutes: ['/device/system-updates'],
    page: 'systemupdate',
    url: 'https://vantage.csw.lenovo.com/v1/web/systemupdatev2/default/',
  },
  {
    displayName: 'Productivity',
    entryUrls: [
      '/productivity/creator-centre',
      '/productivity/meeting-experience',
      '/productivity/smart-toolkit',
    ],
    name: 'productivity',
    nominalRoutes: [
      '/productivity/creator-centre/creator-settings',
      '/productivity/creator-centre/color-calibration',
      '/productivity/smart-toolkit/advanced-toolkit',
      '/productivity/meeting-experience/meeting-manager',
    ],
    page: 'productivity',
    url: 'https://vantage.csw.lenovo.com/v1/web/productivity/default/',
  },
  {
    displayName: 'Learning Zone',
    entryUrls: ['/learning-zone'],
    name: 'learningzone',
    nominalRoutes: [
      '/productivity/learning-zone/smart-scanner',
      '/productivity/learning-zone/lenovo-aware',
    ],
    page: 'learningzone',
    url: 'https://vantage.csw.lenovo.com/v1/web/learningzone/default/',
  },
  {
    displayName: 'Hardware Scan',
    entryUrls: ['/hardware-scan', '/snapshot'],
    isLegacy: true,
    name: 'hardwarescan',
    nominalRoutes: [
      '/hardware-scan',
      '/snapshot',
      '/hardware-scan/view-results',
    ],
    page: 'hardwarescan',
    url: 'https://vantage.csw.lenovo.com/v1/web/hardwarescan/default/',
  },
  {
    displayName: 'Network',
    entryUrls: ['/security/wifi-security'],
    name: 'network',
    nominalRoutes: ['/security/wifi-security'],
    page: 'settings',
    url: 'https://vantage.csw.lenovo.com/v1/web/network/default/',
  },
  {
    displayName: 'Device',
    entryUrls: ['/apps-for-you', '/device/support-detail'],
    entryUrlsExcluded: [
      '/device/system-updates',
      '/device/device-settings',
      '/device/high-density-battery',
    ],
    isLegacy: true,
    name: 'device',
    nominalRoutes: [
      '/apps-for-you/FCF9F618-10F4-4230-99DD-F9B1CCB316AF',
      '/device/support-detail/*',
    ],
    page: 'device',
    url: 'https://vantage.csw.lenovo.com/v1/web/device/default/',
  },
  {
    displayName: 'Vantage Offers',
    entryUrls: ['/vantage-offers'],
    name: 'vantageoffers',
    nominalRoutes: ['/vantage-offers'],
    page: 'vantageoffers',
    url: 'https://vantage.csw.lenovo.com/v1/web/vantageoffers/default/',
  },
  {
    displayName: 'Memory Cleaner',
    entryUrls: ['/memorycleaner'],
    name: 'memorycleaner',
    nominalRoutes: ['/memorycleaner'],
    page: 'settings',
    url: 'https://vantage.csw.lenovo.com/v1/web/memorycleaner/default/',
  },
  {
    displayName: 'My Software',
    entryUrls: ['/modernpreload'],
    name: 'modernpreload',
    nominalRoutes: ['/modernpreload'],
    page: 'modernpreload',
    url: 'https://vantage.csw.lenovo.com/v1/web/modernpreload/default/',
  },
  {
    displayName: 'Smart Care',
    entryUrls: ['/virtual-expert'],
    name: 'virtualexpert',
    nominalRoutes: [
      '/virtual-expert',
      '/virtual-expert/home',
      '/virtual-expert/how-to',
      '/virtual-expert/snapshots',
      '/virtual-expert/troubleshooting',
    ],
    page: 'virtualexpert',
    url: 'https://vantage.csw.lenovo.com/v1/web/virtualexpert/default/',
  },
  {
    displayName: 'Smart Modes',
    entryUrls: ['/modes'],
    name: 'modes',
    nominalRoutes: ['/modes'],
    page: 'settings',
    url: 'https://vantage.csw.lenovo.com/v1/web/modes/default/',
  },
  {
    displayName: 'Smart Share',
    entryUrls: ['/smart-share'],
    name: 'smartshare',
    nominalRoutes: ['/smart-share'],
    page: 'smartshare',
    url: 'https://vantage.csw.lenovo.com/v1/web/smartshare/default/',
  },
  {
    displayName: 'Discovery',
    entryUrls: ['/discovery'],
    name: 'discovery',
    nominalRoutes: ['/discovery', '/discovery/detail'],
    page: 'discovery',
    url: 'https://vantage.csw.lenovo.com/v1/web/discovery/default/',
  },
  {
    displayName: 'OSD',
    entryUrls: ['/osd'],
    name: 'osd',
    nominalRoutes: ['/osd'],
    page: 'osd',
    url: 'https://vantage.csw.lenovo.com/v1/web/aiosd/default/',
  },
  {
    displayName: 'Hardware Store',
    entryUrls: ['/hardware-store'],
    name: 'hardwarestore',
    nominalRoutes: ['/hardware-store'],
    page: 'hardwarestore',
    url: 'https://vantage.csw.lenovo.com/v1/web/hardwarestore/default/',
  },
  {
    displayName: 'Monitor',
    entryUrls: ['/monitor'],
    name: 'monitor',
    nominalRoutes: ['/monitor'],
    page: 'monitor',
    url: 'https://vantage.csw.lenovo.com/v1/web/monitor/default/',
  },
  {
    displayName: 'File Cleaner',
    entryUrls: ['/filecleaner'],
    name: 'filecleaner',
    nominalRoutes: ['/filecleaner'],
    page: 'filecleaner',
    url: 'https://vantage.csw.lenovo.com/v1/web/filecleaner/default/',
  },
  {
    displayName: 'Device Resilience',
    entryUrls: ['/workflow'],
    name: 'workflow',
    nominalRoutes: ['/workflow'],
    page: 'workflow',
    url: 'https://vantage.csw.lenovo.com/v1/web/workflow/default/',
  },
  {
    displayName: 'AI Startup Boost',
    entryUrls: ['/startupboost'],
    name: 'startupboost',
    nominalRoutes: ['/startupboost'],
    page: 'startupboost',
    url: 'https://vantage.csw.lenovo.com/v1/web/startupboost/default/',
  },
  {
    displayName: 'Lenovo Qira',
    entryUrls: ['/qira'],
    name: 'qira',
    nominalRoutes: ['/qira'],
    page: 'qira',
    url: 'https://vantage.csw.lenovo.com/v1/web/qira/default/',
  },
];

const APPLIKE_PAGES: SubApp[] = [
  {
    buildIn: true,
    entryUrls: ['/device'],
    isPreloadEnabled: false,
    name: 'mydevice',
    nominalRoutes: ['/device'],
    page: 'settings',
    url: '',
  },
];

const useOverrideSubApp = (subApps: SubApp[]) => {
  const { hyp } = useContext(GlobalContext);
  const subAppsOverride = useMemo(() => {
    const subAppsOverride: SubApp[] = [...subApps];

    const updateSubApp = (
      appName: SubAppName,
      updater: (app: SubApp) => SubApp
    ) => {
      const idx = subAppsOverride.findIndex((t) => t.name === appName);
      if (idx !== -1) {
        subAppsOverride[idx] = updater(subAppsOverride[idx]);
      }
    };

    const removeRoute = (subAppName: SubAppName, route: string) =>
      updateSubApp(subAppName, (app) => ({
        ...app,
        entryUrls: app.entryUrls?.filter((url) => url !== route),
        nominalRoutes: app.nominalRoutes?.filter((url) => url !== route),
      }));

    if (hyp['Utilities']) {
      const networkUpdater: (app: SubApp) => SubApp = (app) => ({
        ...app,
        displayName: 'Network',
        name: 'network',
        page: 'utilities',
        url: app.url.replace('wifisecurity', 'network'),
      });

      updateSubApp('wifisecurity', networkUpdater);
      updateSubApp('network', networkUpdater);
      updateSubApp('memorycleaner', (app) => ({
        ...app,
        page: 'utilities',
      }));
    }

    if (hyp['ExperimentalHardwareScanNewUI']) {
      updateSubApp('hardwarescan', (app) => ({
        ...app,
        displayName: 'Hardware Scan',
        entryUrls: app.entryUrls!.concat([
          '/hardware-scan-history',
          '/hardware-scan-advanced',
          '/hardware-scan-thermal-tool',
        ]),
        isLegacy: false,
        name: 'hardwarescanv2',
        nominalRoutes: app.nominalRoutes.concat([
          '/hardware-scan-history',
          '/hardware-scan-advanced',
          '/hardware-scan-thermal-tool',
        ]),
        url: app.url.replace('hardwarescan', 'hardwarescanv2'),
      }));

      removeRoute('hardwarescanv2', '/hardware-scan/view-results');
    }

    // Expected hypothesis with version control, while not supported yet
    // that's why isCDDevice is not included in the hypothesis

    return subAppsOverride;
  }, [hyp, subApps]);

  return subAppsOverride;
};

export const useRegistry = () => {
  const { hyp } = useContext(GlobalContext);
  const [subApps, setSubApps] = useState<SubApp[]>([
    ...SUB_APPS,
    ...APPLIKE_PAGES,
  ]);
  const subAppsOverride = useOverrideSubApp(subApps);

  useMount(async () => {
    if (!hyp.MFERegistryEnabled) {
      return;
    }
    const worker = new Worker(
      new URL('../../workers/registry-worker.ts', import.meta.url)
    );
    const rpcProvider = new RpcProvider(
      (message) => {
        worker!.postMessage(message);
      },
      (cb) => {
        worker!.addEventListener('message', (e) => {
          cb(e.data);
        });
      }
    );

    (
      Promise.race([
        new Promise((_resolve, reject) => {
          worker!.addEventListener('error', (event) => {
            reject(new Error('RegistryWorker error' + event.message));
          });
        }),
        rpcProvider!.rpc<SubApp[]>('getSubApps', {
          jwsAlg: import.meta.env.PUBLIC_REGISTRY_JWS_ALG,
          jwsPublicKey: import.meta.env.PUBLIC_REGISTRY_JWS_PUBLIC_KEY,
        }),
      ]) as Promise<SubApp[]>
    )
      .then(setSubApps)
      .catch(noop);
  });

  return {
    subApps: subAppsOverride,
  };
};
