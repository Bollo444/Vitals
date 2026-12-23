import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useSystemUpdateCapability: () => () => {
  [key in RouteID]?: boolean;
} = () => {
  const { tags, info, hyp } = useContext(GlobalContext);
  const { os, hw } = info;
  return () => {
    return {
      SystemUpdate:
        !('System.Profile.MMD' in tags) &&
        !os.isSMode &&
        !hw.isArm &&
        hyp['SupportSystemUpdate'] !== false,
    };
  };
};

export { useSystemUpdateCapability };
