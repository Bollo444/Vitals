import {
  useActivationCapability,
  useActivationFeaturesCapability,
  useAIAssistantCapability,
  useDeviceCapability,
  useDiscoveryCapability,
  useHardwareScanCapability,
  useHardwareStoreCapability,
  useIdentityCapability,
  useMiniGamingCapability,
  useModernPreloadSyncCapability,
  useProductivityCapability,
  useSearchCapability,
  useSecurityCapability,
  useSettingsCapability,
  useSmartLockCapability,
  useSmartPerformanceCapability,
  useSmartShareCapability,
  useSupportCapability,
  useSystemUpdateCapability,
  useWifiCapability,
} from '@guards/index';
import { useMachineFixCapability } from '@guards/use-machinefix-capability';
import { useMemoryCleanerCapability } from '@guards/use-memorycleaner-capability';

export const useRouteCaps = () => {
  const syncCaps = [
    useDeviceCapability(),
    useMiniGamingCapability(),
    useHardwareScanCapability(),
    useSettingsCapability(),
    useModernPreloadSyncCapability(),
    useSupportCapability(),
    useSearchCapability(),
    useHardwareStoreCapability(),
    useSecurityCapability(),
    useProductivityCapability(),
    useSystemUpdateCapability(),
    useMemoryCleanerCapability(),
    useAIAssistantCapability(),
    useDiscoveryCapability(),
    useSmartShareCapability(),
    useActivationCapability(),
  ];

  const asyncCaps = [
    {
      checker: useWifiCapability(),
      key: 'WifiCapability',
    },
    {
      checker: useSmartLockCapability(),
      key: 'SmartLockCapability',
    },
    {
      checker: useSmartPerformanceCapability(),
      key: 'SmartPerformanceCapability',
    },
    {
      checker: useIdentityCapability(),
      key: 'IdentityCapability',
    },
    {
      checker: useActivationFeaturesCapability(),
      key: 'ActivationFeaturesCapability',
    },
    {
      checker: useMachineFixCapability(),
      key: 'MachineFixCapability',
    },
  ];

  return {
    asyncCaps,
    syncCaps,
  };
};
