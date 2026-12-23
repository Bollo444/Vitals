import type { useBetaFeatures } from '@hooks/useBetaFeatures/use-beta-features';

import { asyncNoop, noop } from 'es-toolkit/function';
import { createContext } from 'react';

export type BetaFeatures = ReturnType<typeof useBetaFeatures>;

export const BetaFeaturesContext = createContext<BetaFeatures>({
  bindingsReady: false,
  boundFeatureKeys: [],
  boundFeatures: undefined,
  deviceIneligibleKeys: [],
  eligibleFeatures: [],
  hasJoinedBetaProgram: false,
  isInternalUser: false,
  mergeBoundFeatures: noop,
  refreshBoundFeatures: asyncNoop,
  setHasJoinedBetaProgram: noop,
});
