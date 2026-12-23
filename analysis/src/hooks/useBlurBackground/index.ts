import { GlobalContext } from '@contexts/global';
import { useIsHomePage } from '@hooks/useIsHomePage';
import { useContext } from 'react';

export const useBlurBackgroundEnabled = () => {
  const { hyp } = useContext(GlobalContext);
  const isHomePage = useIsHomePage();

  return isHomePage && hyp['BlurBackground'];
};

export const useBlurSurface = () => {
  const enabled = useBlurBackgroundEnabled();

  return enabled
    ? {
        backdropFilter: 'blur(90px)',
        backgroundColor: 'surfaces.containerBlur',
      }
    : {};
};
