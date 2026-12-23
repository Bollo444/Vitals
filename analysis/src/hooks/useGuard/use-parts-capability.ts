import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

export const usePartsCapability = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const {
    PartsLookupMenuFeature,
    PartsOfferFeature,
    PartsSupportMenuFeature,
    VirtualExpert,
  } = hyp;
  const { isCDDevice } = info.hw;
  const partsBaseAccess = !isCDDevice && !isZYMachine && !VirtualExpert;

  return {
    partsAvailable:
      partsBaseAccess &&
      Boolean(
        PartsLookupMenuFeature || PartsOfferFeature || PartsSupportMenuFeature
      ),
    partsLookupAvailable: partsBaseAccess && Boolean(PartsLookupMenuFeature),
    partsOfferAvailable: partsBaseAccess && Boolean(PartsOfferFeature),
    partsSupportAvailable: partsBaseAccess && Boolean(PartsSupportMenuFeature),
  };
};
