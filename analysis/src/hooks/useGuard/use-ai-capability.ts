import { GlobalContext } from '@contexts/global';
import { sanitizeStorage } from '@vantage/core-hooks';
import { useContext } from 'react';

const useAIAssistantCapability: () => () => Partial<
  Record<RouteID, boolean>
> = () => {
  const { hyp } = useContext(GlobalContext);

  return () => {
    const sanitized = sanitizeStorage(
      'FeatureCaps',
      window.localStorage.getItem('FeatureCaps'),
      true
    );
    const featureCaps: Record<string, unknown> = sanitized.valid
      ? (sanitized.value as Record<string, unknown>)
      : {};
    const email =
      Boolean(featureCaps['email-assistant']) && !hyp['DisabledEmailAssistant'];
    const file =
      Boolean(featureCaps['file-assistant']) && !hyp['DisabledFileAssistant'];
    const wallpaper =
      (hyp.WallpaperAutoEnroll || Boolean(featureCaps['wallpaper'])) &&
      !hyp['DisabledWallpaper'];

    return {
      AI: email || file || wallpaper,
      EmailAssistant: email,
      FileAssistant: file,
      TryEmailAssistant: false,
      TryFileAssistant: false,
      TryWallpaper: false,
      Wallpaper: wallpaper,
    };
  };
};

export { useAIAssistantCapability };
