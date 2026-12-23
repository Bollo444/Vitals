import { BETA_FEATURES } from '@components/navigation/navigations';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import {
  type BoundFeatureItem,
  type FeatureItem,
  getBoundFeatures,
  getFeatures,
  getGroupUserData,
  type GroupUserResponse,
} from '@vantage/beta-program';
import { evalDeviceFilter } from '@vantage/core-bridge';
import { useLocalForage, useWinRTNetwork } from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import { useContext, useEffect, useMemo, useState } from 'react';

export type BetaCatalog = ReturnType<typeof useBetaFeatures>;

export type BetaFeatureInstallStatus =
  | 'activated'
  | 'installFailed'
  | 'installing';

export interface BetaProgramCacheState {
  hasAgreedLicense?: boolean;
  hasExited?: boolean;
  hasJoined?: boolean;
  installStatuses?: Partial<Record<RouteID, BetaFeatureInstallStatus>>;
  isBadgeDismissed?: boolean;
  seenBetaFeatureKeys?: string[];
}

export const useBetaFeatures = (shouldLoadBetaData: boolean) => {
  const BETA_PROGRAM_CACHE_KEY = '[LocalStorageKey] BetaProgramState';
  const { isLoggedIn } = useContext(LoginContext);
  const { hyp, info } = useContext(GlobalContext);
  const EnableBeta = Boolean(hyp['EnableBetaProgram']);
  const { online } = useWinRTNetwork();
  const betaFeatureIds = new Set(BETA_FEATURES.map((f) => f.route));
  const [evaluatedFeatures, setEvaluatedFeatures] = useState<
    { feature: FeatureItem; passed: boolean }[]
  >([]);
  const eligibleFeatures = useMemo(
    () => evaluatedFeatures.filter((e) => e.passed).map((e) => e.feature),
    [evaluatedFeatures]
  );
  const deviceIneligibleKeys = useMemo(
    () =>
      evaluatedFeatures
        .filter((e) => !e.passed)
        .map((e) => e.feature.featureKey as RouteID),
    [evaluatedFeatures]
  );
  const { getItem } = useLocalForage();
  const cachedState =
    (getItem(BETA_PROGRAM_CACHE_KEY) as BetaProgramCacheState) ?? {};
  const [boundFeatures, setBoundFeatures] = useState<
    BoundFeatureItem[] | undefined
  >();
  const [hasJoinedBetaProgram, setHasJoinedBetaProgram] = useState(
    Boolean(cachedState.hasJoined)
  );
  const [groupUserData, setGroupUserData] = useState<
    GroupUserResponse | undefined
  >();
  const [externalRawFeatures, setExternalRawFeatures] = useState<FeatureItem[] | null>(null);

  const mergeBoundFeatures = useMemoizedFn((items: BoundFeatureItem[]) => {
    setBoundFeatures((prev) => {
      const merged = new Map((prev ?? []).map((f) => [f.featureKey, f]));
      items.forEach((f) => merged.set(f.featureKey, f));
      return Array.from(merged.values());
    });
  });

  const filterEligibleFeatures = useMemoizedFn(
    async (features: FeatureItem[]) => {
      const betaOnly = features
        .filter((f) => betaFeatureIds.has(f.featureKey as RouteID))
        .filter((f) => f.available)
        .filter((f) => f.eligibilityRule !== null);
      const eligible = await Promise.all(
        betaOnly.map((f) =>
          evalDeviceFilter(f.eligibilityRule!).catch(() => false)
        )
      );
      setEvaluatedFeatures(
        betaOnly.map((feature, i) => ({ feature, passed: eligible[i] })));
    });

  const resolveHasJoinedBetaProgram = ({
    bindings,
    groupData,
  }: {
    bindings: BoundFeatureItem[];
    groupData?: GroupUserResponse;
  }) => {
    const internal = groupData && groupData.groupType !== 'COMMON';

    if (internal) {
      return groupData.activeState === 'ACTIVE';
    }

    const cachedState =
      (getItem(BETA_PROGRAM_CACHE_KEY) as BetaProgramCacheState) ?? {};
    return (
      !cachedState.hasExited &&
      (bindings.length > 0 || Boolean(cachedState.hasJoined))
    );
  };

  const getBoundBetaFeatures = useMemoizedFn(async () => {
    const boundFeatures = await getBoundFeatures().catch(() => []);
    setBoundFeatures(boundFeatures);
    return boundFeatures;
  });

  const refreshBoundFeatures = useMemoizedFn(async () => {
    const bindings = await getBoundBetaFeatures();
    setBoundFeatures(bindings);
    
    setHasJoinedBetaProgram(
      resolveHasJoinedBetaProgram({
        bindings,
        groupData: groupUserData,
      })
    );
  });

  const getBetaFeatures = useMemoizedFn(async () => {
    const features = await getFeatures(info.os.country).catch(() => {
      return [];
    });
    setExternalRawFeatures(features);
    return features;
  });

  const getUserBetaData = useMemoizedFn(async () => {
    try {
      const data = await getGroupUserData();
        setGroupUserData(data);
        return data;
      }
    catch {
        setGroupUserData(undefined);
        return undefined;
      };
  });

  const LoadBetaInfoByUserType = useMemoizedFn(async () => {
    const [groupData, bindings] = await Promise.all([
      getUserBetaData(),
      getBoundFeatures().catch(() => [] as BoundFeatureItem[]),
    ]);
    const internal = groupData && groupData.groupType !== 'COMMON';
    let currentFeatures = externalRawFeatures;
    if (internal) {
      currentFeatures = groupData.features || [];
    } else if (externalRawFeatures === null) {
      currentFeatures = await getBetaFeatures();
    }
    await filterEligibleFeatures(currentFeatures || []);
    setBoundFeatures(bindings);
    setHasJoinedBetaProgram(resolveHasJoinedBetaProgram({bindings, groupData}))
  });

  useEffect(() => {
    if (!shouldLoadBetaData || !EnableBeta || !online) {
      return;
    }

    if (!isLoggedIn) {
      if (externalRawFeatures === null) {
        getBetaFeatures().then(filterEligibleFeatures);
      } else {
        filterEligibleFeatures(externalRawFeatures);
      }
      return;
    }

    if(isLoggedIn) {
      LoadBetaInfoByUserType();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldLoadBetaData, EnableBeta, isLoggedIn, online]);

  useUpdateEffect(() => {
    if (!isLoggedIn) {
      setBoundFeatures(undefined);
      setGroupUserData(undefined);
    }
  }, [isLoggedIn]);

  const boundFeatureKeys = hasJoinedBetaProgram
    ? (boundFeatures ?? []).map((f) => f.featureKey as RouteID)
    : [];
  const isInternalUser =
    groupUserData !== undefined && groupUserData.groupType !== 'COMMON';

  return {
    bindingsReady: boundFeatures !== undefined,
    boundFeatureKeys,
    boundFeatures,
    deviceIneligibleKeys,
    eligibleFeatures,
    hasJoinedBetaProgram,
    isInternalUser,
    mergeBoundFeatures,
    refreshBoundFeatures,
    setHasJoinedBetaProgram,
  };
};
