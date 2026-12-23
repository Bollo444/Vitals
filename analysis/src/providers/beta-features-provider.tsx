import { BetaFeaturesContext } from '@contexts/beta-features';
import { GlobalContext } from '@contexts/global';
import { useBetaFeatures } from '@hooks/useBetaFeatures/use-beta-features';
import { retrieveRoute } from '@routes/config';
import { ReactNode, useContext } from 'react';
import { useLocation } from 'react-router';

export const BetaFeaturesProvider = ({ children }: { children: ReactNode }) => {
  const { hyp } = useContext(GlobalContext);
  const location = useLocation();
  const currentRoute = retrieveRoute(location.pathname)?.id;
  const isUtilitiesRoute = currentRoute === 'Utilities';
  const enableUtilitiesBetaBadge = Boolean(hyp['EnableUtilitiesBetaBadge']);
  const shouldLoadBetaData = enableUtilitiesBetaBadge || isUtilitiesRoute;

  const catalog = useBetaFeatures(shouldLoadBetaData);
  return (
    <BetaFeaturesContext.Provider value={catalog}>
      {children}
    </BetaFeaturesContext.Provider>
  );
};
