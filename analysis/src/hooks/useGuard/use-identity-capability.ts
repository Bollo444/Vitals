import { GlobalContext } from '@contexts/global';
import { useShellGetRequest } from '@hooks/useShellRequest';
import { useZYMachine } from '@hooks/useZYMachine';
import { useLocalForage, useSanitizeUrl } from '@vantage/core-hooks';
import { useContext } from 'react';

const useIdentityCapability: () => () => Promise<
  Partial<Record<RouteID, boolean>>
> = () => {
  const shellGetRequest = useShellGetRequest();
  const sanitizeUrl = useSanitizeUrl();
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const { hyp, info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const { getItem, setItem } = useLocalForage();
  let localCacheData = getItem('[LocalStorageKey] DeviceInfoFromSN');
  if (localCacheData === null || localCacheData === undefined) {
    localCacheData = { region: '' };
  }

  const getRegionBySN = async ({
    apiRoot,
    country,
    language,
    serialnumber,
  }: {
    apiRoot: string;
    country: string;
    language: string;
    serialnumber: string;
  }) => {
    const reqUrl = sanitizeUrl(
      `${apiRoot}/api/v4/etickets/v1/detection/device-info?SerialNumber=${serialnumber}&Country=${country}&Language=${language}&source=COMPANION`
    );
    const result = await shellGetRequest(reqUrl, {
      headers: { source: 'COMPANION' },
    });
    return result?.data?.country ?? '';
  };

  return async () => {
    let c = {
      LenovoIdentityAdvisor: false,
    };
    if (hyp['DisableIdentityAdvisor']) return c;
    const serviceLangMap = new Map([
      ['pt', 'pt-pt'],
      ['pt-br', 'pt'],
      ['zh-hant', 'zh'],
    ]);
    let region = localCacheData?.region ?? '';
    if (!region) {
      (async function () {
        region = await getRegionBySN({
          apiRoot,
          country: info.os.country.toLowerCase(),
          language:
            (
              serviceLangMap.get(info.os.locale) || info.os.locale
            ).toLowerCase() ?? 'en',
          serialnumber: info.hw.serialnumber,
        });
        setItem('[LocalStorageKey] DeviceInfoFromSN', { region: region });
      })();
      return c;
    }
    const supportRegions = hyp['LenovoIdentityAdvisorSubApp']
      ?.toString()
      .toLowerCase()
      .split('_');
    if (
      region &&
      supportRegions?.includes(region.toLowerCase()) &&
      !isZYMachine
    ) {
      c = { LenovoIdentityAdvisor: true };
    }
    return c;
  };
};

export { useIdentityCapability };
