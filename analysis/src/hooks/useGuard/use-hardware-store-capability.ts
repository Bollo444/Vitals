import { GlobalContext } from '@contexts/global';
import { isString } from 'es-toolkit/compat';
import { useContext } from 'react';

const useHardwareStoreCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp, info } = useContext(GlobalContext);

  return () => {
    const supportedCountries = isString(hyp['HardwareStoreRegions'])
      ? hyp['HardwareStoreRegions'].split(',')
      : [];

    return {
      HardwareStore:
        Boolean(hyp['HardwareStoreEnabled']) &&
        supportedCountries.includes(info.os.country.toLowerCase()),
    };
  };
};

export { useHardwareStoreCapability };
