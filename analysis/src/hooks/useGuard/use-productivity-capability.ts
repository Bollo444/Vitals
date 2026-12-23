import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useProductivityCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp, info } = useContext(GlobalContext);
  const { hw, os } = info;

  return () => {
    let c = {
      ELearningZone: false,
      LenovoAware: false,
      LenovoSmartScanner: false,
    };

    if (!os.isSMode && !hw.isArm) {
      const ss = hyp['SmartScanner'] === true;
      const la = hyp['LenovoAware'] === true;

      c = {
        ELearningZone: ss || la,
        LenovoAware: la,
        LenovoSmartScanner: ss,
      };
    }
    return c!;
  };
};

export { useProductivityCapability };
