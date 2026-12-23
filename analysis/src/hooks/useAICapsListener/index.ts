import { GlobalContext } from '@contexts/global';
import { RouteContext } from '@contexts/route';
import { useAIAssistantCapability } from '@guards/use-ai-capability';
import { retrieveRoute } from '@root/src/routes/config';
import { sanitizeStorage } from '@vantage/core-hooks';
import { usePrevious, useUpdateEffect } from 'ahooks';
import { omit } from 'es-toolkit/object';
import { useContext, useEffect } from 'react';
import { useLocation } from 'react-router';

export const useAICapsListener = () => {
  const { updateCaps } = useContext(RouteContext);
  const { info } = useContext(GlobalContext);
  const location = useLocation();
  const prevLocation = usePrevious(
    location,
    (prev, next) => prev?.key !== next?.key
  );
  const aiCapCheck = useAIAssistantCapability();

  useUpdateEffect(() => {
    if (!prevLocation) return;
    const prevSubapp = retrieveRoute(prevLocation.pathname)?.subApp;
    const subapp = retrieveRoute(location.pathname)?.subApp;

    if (!(prevSubapp && prevSubapp === 'ai' && subapp !== 'ai')) return;

    updateCaps(aiCapCheck());
  }, [location]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'FeatureCaps') {
        const sanitized = sanitizeStorage('FeatureCaps', event.newValue, true);
        const featureCaps: Record<string, unknown> = sanitized.valid
          ? (sanitized.value as Record<string, unknown>)
          : {};
        const isNZ = info.os.country === 'NZ';

        if (!isNZ && featureCaps['wallpaper'] === true) {
          return;
        }

        updateCaps(
          omit(aiCapCheck(), [
            'TryEmailAssistant',
            'TryFileAssistant',
            'TryWallpaper',
          ])
        );
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateCaps]);
};
