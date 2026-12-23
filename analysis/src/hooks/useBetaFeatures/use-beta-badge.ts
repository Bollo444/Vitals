import { BetaFeaturesContext } from '@contexts/beta-features';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { useLocalForage } from '@vantage/core-hooks';
import { useCreation, useMemoizedFn, useUpdateEffect } from 'ahooks';
import { useContext, useRef, useState } from 'react';

import type { BetaProgramCacheState } from './use-beta-features';

const BETA_PROGRAM_CACHE_KEY = '[LocalStorageKey] BetaProgramState';

export const useBetaBadge = () => {
  const { isLoggedIn, state: loginState, userGuid } = useContext(LoginContext);
  const { hyp } = useContext(GlobalContext);
  const {
    bindingsReady,
    boundFeatureKeys,
    eligibleFeatures,
    hasJoinedBetaProgram,
    isInternalUser,
  } = useContext(BetaFeaturesContext);
  const { getItem, setItem } = useLocalForage();
  const EnableUtilitiesBetaBadge = Boolean(hyp['EnableUtilitiesBetaBadge']);
  const cachedState =
    (getItem(BETA_PROGRAM_CACHE_KEY) as BetaProgramCacheState) ?? {};

  const [isBadgeDismissed, setIsBadgeDismissed] = useState(
    Boolean(cachedState.isBadgeDismissed)
  );

  const [lastUnboundKeys, setLastUnboundKeys] = useState<RouteID[]>([]);
  const [seenBetaFeatureKeys, setSeenBetaFeatureKeys] = useState<string[]>(
    cachedState.seenBetaFeatureKeys ?? []
  );
  const lastUserGuidRef = useRef(userGuid);

  const activatableKeys = useCreation(() =>
      eligibleFeatures
        .filter((f) => isInternalUser || f.capAvailable)
        .map((f) => f.featureKey as RouteID),
    [eligibleFeatures, isInternalUser]);

  const unboundKeys = useCreation(() => {
    const boundKeys = new Set(boundFeatureKeys);
    return activatableKeys.filter((key) => !boundKeys.has(key));
  }, [boundFeatureKeys, activatableKeys]);

  useUpdateEffect(() => {
    if (
      userGuid &&
      lastUserGuidRef.current &&
      userGuid !== lastUserGuidRef.current
    ) {
      setLastUnboundKeys([]);
      setSeenBetaFeatureKeys([]);
      setItem(BETA_PROGRAM_CACHE_KEY, {
        ...getItem(BETA_PROGRAM_CACHE_KEY),
        seenBetaFeatureKeys: [],
      });
    }
    if (userGuid) {
      lastUserGuidRef.current = userGuid;
    }
  }, [userGuid]);

  useUpdateEffect(() => {
    if (!hasJoinedBetaProgram) {
      setLastUnboundKeys([]);
    }
  }, [hasJoinedBetaProgram]);

  const dismissUtilitiesBetaBadge = useMemoizedFn(() => {
    if (!isBadgeDismissed) {
      setIsBadgeDismissed(true);
      setItem(BETA_PROGRAM_CACHE_KEY, {
        ...getItem(BETA_PROGRAM_CACHE_KEY),
        isBadgeDismissed: true,
      });
    }
    if (isInternalUser) {
      setSeenBetaFeatureKeys(activatableKeys);
      setItem(BETA_PROGRAM_CACHE_KEY, {
        ...getItem(BETA_PROGRAM_CACHE_KEY),
        seenBetaFeatureKeys: activatableKeys,
      });
    } else {
      setLastUnboundKeys(unboundKeys);
    }
  });

  const shouldShowUtilitiesBetaBadge = useMemoizedFn(
    ({
      hasEligibleFeatures,
      isActivated,
      isBadgeDismissed,
      isInternalUser,
      lastUnboundKeys,
      seenBetaFeatureKeys,
      unboundKeys,
    }: {
      hasEligibleFeatures: boolean;
      isActivated: boolean;
      isBadgeDismissed: boolean;
      isInternalUser: boolean;
      lastUnboundKeys: string[];
      seenBetaFeatureKeys: string[];
      unboundKeys: string[];
    }) => {
      if (isActivated) {
        if (isInternalUser) {
          return activatableKeys.some(
            (key) => !seenBetaFeatureKeys.includes(key)
          );
        }
        return unboundKeys.some((key) => !lastUnboundKeys.includes(key));
      }
      return hasEligibleFeatures && !isBadgeDismissed;
    });

  const waitingForBindings = isLoggedIn && !bindingsReady;
  const showWhileWaiting = loginState === 'login' && activatableKeys.length > 0 && !isBadgeDismissed;
  const showUtilitiesBetaBadge =
    Boolean(loginState) &&
    EnableUtilitiesBetaBadge &&
    (waitingForBindings
      ? showWhileWaiting
      : shouldShowUtilitiesBetaBadge({
          hasEligibleFeatures: activatableKeys.length > 0,
          isActivated: isLoggedIn && hasJoinedBetaProgram,
          isBadgeDismissed,
          isInternalUser,
          lastUnboundKeys,
          seenBetaFeatureKeys,
          unboundKeys,
        }));

  return { dismissUtilitiesBetaBadge, showUtilitiesBetaBadge };
};
