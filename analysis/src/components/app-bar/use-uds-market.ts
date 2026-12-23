import { GlobalContext } from '@contexts/global';
import { useSanitizeUrl } from '@vantage/core-hooks';
import { unescape } from 'es-toolkit/compat';
import { isString } from 'es-toolkit/predicate';
import { useContext } from 'react';

export const useUDSMarket = () => {
  const { hyp } = useContext(GlobalContext);
  const showUDSMarket = Boolean(hyp.UDSMarketplace);
  const sanitizeUrl = useSanitizeUrl();

  return {
    showUDSMarket,
    udsMarketUrl: isString(hyp.UDSMarketplace)
      ? sanitizeUrl(unescape(hyp.UDSMarketplace))
      : undefined,
  };
};
