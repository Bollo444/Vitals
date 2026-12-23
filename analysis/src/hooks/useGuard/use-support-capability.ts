import { GlobalContext } from '@contexts/global';
import { useZYMachine } from '@hooks/useZYMachine';
import { useContext } from 'react';

import { usePartsCapability } from './use-parts-capability';

const useSupportCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp, info } = useContext(GlobalContext);

  const { isZYMachine } = useZYMachine();
  const {partsLookupAvailable, partsSupportAvailable} = usePartsCapability()

  return () => {
    const { VirtualExpert } = hyp;
    const { isArm, isCDDevice } = info.hw;
    const supportServicesAccess = !isZYMachine && !VirtualExpert;

    if (VirtualExpert) {
      return {
        SupportHealthReport: false,
        SupportHowTo: false,
        SupportPartsLookUp: false,
        SupportPartsOffer: false,
        SupportPartsSupport: false,
        SupportServices: false,
        SupportWarrantyUpgrade: false,
        VirtualExpert: true,
        VirtualExpertHome: true,
        VirtualExpertHowTo: true,
        VirtualExpertSnapshots: true,
        VirtualExpertTroubleshooting: true,
      };
    } else {
      return {
        SupportHealthReport:
          supportServicesAccess &&
          !isArm &&
          !isCDDevice &&
          !!hyp.SupportHealthReportFeature,
        SupportHowTo: supportServicesAccess,
        SupportPartsLookUp: partsLookupAvailable,
        SupportPartsOffer: supportServicesAccess,
        SupportPartsSupport: partsSupportAvailable,
        SupportServices: supportServicesAccess,
        SupportWarrantyUpgrade: supportServicesAccess,
        VirtualExpert: false,
        VirtualExpertHome: false,
        VirtualExpertHowTo: false,
        VirtualExpertSnapshots: false,
        VirtualExpertTroubleshooting: false,
      };
    }
  };
};

export { useSupportCapability };
