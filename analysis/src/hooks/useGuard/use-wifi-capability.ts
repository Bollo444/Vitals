import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { sendContract } from '@vantage/core-bridge';
import { useLocalForage } from '@vantage/core-hooks';
import { isNull } from 'es-toolkit/predicate';
import { useContext } from 'react';

const useGetSecurityContract = () => {
  const { getItem, setItem } = useLocalForage();
  const wifiCapability = getItem('[LocalStorageKey] SecurityWifiSecurityCap');

  return async () => {
    const cap =
      isNull(wifiCapability) || wifiCapability === undefined
        ? await sendContract({
            command: 'Get-State',
            contract: 'SystemManagement.WiFiSecurity',
            payload: {
              SettingList: [
                {
                  key: 'AppPfn',
                  value: (window.Windows?.ApplicationModel as any)?.Package
                    ?.current?.id?.familyName,
                },
              ],
            },
          })
            .then(
              ({
                SettingList,
              }: {
                SettingList: { key: string; value: string }[];
              }) => {
                return (
                  SettingList?.find((s) => s.key === 'IsSupported')?.value ===
                  'true'
                );
              }
            )
            .catch(() => null)
        : wifiCapability;

    setItem('[LocalStorageKey] SecurityWifiSecurityCap', cap);

    return cap === null ? false : cap;
  };
};

const useWifiCapability: () => [
  Partial<Record<RouteID, boolean>>,
  () => Promise<Partial<Record<RouteID, boolean>>>,
] = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { os } = info;
  const getSecurityContract = useGetSecurityContract();
  const { isZYMachine } = useZYMachine();
  const isSMode = os.isSMode;

  return [
    {
      Utilities: !isSMode,
      WiFiSecurity: !isSMode,
    },
    async () => {
      const networkSubAppEnabled = hyp['NetworkSubApp'] === true;
      const utilitiesEnabled = hyp['Utilities'];

      const securityCap = isSMode ? false : await getSecurityContract();

      const wifiCap = !isSMode && networkSubAppEnabled && securityCap;

      return {
        Utilities: isSMode
          ? false
          : isZYMachine
            ? wifiCap && utilitiesEnabled
            : utilitiesEnabled,
        WiFiSecurity: wifiCap,
      };
    },
  ];
};

export { useWifiCapability };
