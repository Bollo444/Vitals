import { BETA_FEATURES } from '@components/navigation/navigations';
import { BetaFeaturesContext } from '@contexts/beta-features';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { RouteContext } from '@contexts/route';
import {
  batchBindFeatures,
  batchUnbindFeatures,
  getBoundFeatures,
  getWaitlistRecord,
  type WaitlistRecordResponse,
  type WaitlistRecordStatus,
} from '@vantage/beta-program';
import {
  evalDeviceFilter,
  joinBetaProgram,
  sendContract,
  setBetaWaitlistState,
  Unstable_setRegistryValue,
} from '@vantage/core-bridge';
import {
  useEvent,
  useLocalForage,
  useLocalForageState,
  useWinRTNetwork,
} from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import dayjs from 'dayjs';
import { noop } from 'es-toolkit/compat';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';


interface WaitlistState {
  expiresAt: null | number;
  status: null | WaitlistRecordStatus;
}
const NO_WAITLIST: WaitlistState = { expiresAt: null, status: null };
export interface BetaFeatureInfo {
  available: boolean;
  endTime: null | number;
  key: RouteID;
  remaining: null | number;
}

export type BetaFeatureInstallStatus =
  | 'activated'
  | 'installFailed'
  | 'installing';

export type BindBetaFeaturesResult =
  | {
      errorKind: 'betaFull' | 'concluded' | 'tryAgain' | null;
      hasNewBindSuccess: false;
      isFirstTimeSuccess: false;
    }
  | { errorKind: null; hasNewBindSuccess: true; isFirstTimeSuccess: boolean };

interface BetaFeatureBinding {
  addin: string | string[];
  name: string;
  registryKey: string;
  webapp: string;
}

interface BetaProgramCacheState {
  hasAgreedLicense?: boolean;
  hasExited?: boolean;
  hasJoined?: boolean;
  installStatuses?: Partial<Record<RouteID, BetaFeatureInstallStatus>>;
  isBadgeDismissed?: boolean;
}

interface BetaProgramConfig {
  expiredFeatureRemainDays?: number;
  featureBindings?: Partial<Record<RouteID, BetaFeatureBinding>>;
}

interface CheckFeatureAvailableResult {
  available: boolean;
  reason: ErrorType | null;
}

type ErrorType = 'ApiError' | 'Expired';

const USER_TAGS_REGISTRY_LOCATION =
  'HKCU\\SOFTWARE\\Lenovo\\VantageService\\UserTags';
const INSTALL_RETRY_DELAY_MS = Number(
  import.meta.env.PUBLIC_BETA_PROGRAM_INSTALL_RETRY_DELAY_MS
);
const INSTALL_RETRY_MAX = Number(
  import.meta.env.PUBLIC_BETA_PROGRAM_INSTALL_RETRY_MAX
);
const TRIGGER_UPDATE_TIMEOUT_MS = Number(
  import.meta.env.PUBLIC_BETA_PROGRAM_TRIGGER_UPDATE_TIMEOUT_MS
);

const UI_ALREADY_UPDATING = 409;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const useBetaProgram = () => {
  const BETA_PROGRAM_CACHE_KEY = '[LocalStorageKey] BetaProgramState';
  const { isLoggedIn, userGuid } = useContext(LoginContext);
  const { updateCaps } = useContext(RouteContext);
  const { hyp, info } = useContext(GlobalContext);
  const {
    bindingsReady,
    boundFeatureKeys,
    boundFeatures,
    deviceIneligibleKeys,
    eligibleFeatures,
    hasJoinedBetaProgram,
    mergeBoundFeatures,
    refreshBoundFeatures,
    setHasJoinedBetaProgram,
  } = useContext(BetaFeaturesContext);
  const { getItem, setItem } = useLocalForage();
  const cachedState =
    (getItem(BETA_PROGRAM_CACHE_KEY) as BetaProgramCacheState) ?? {};
  const [betaFeatures, setBetaFeatures] = useLocalForageState<
    BetaFeatureInfo[]
  >('[LocalStorageKey] BetaFeatures', []);
  const [waitlist, setWaitlist] = useState<WaitlistState>(NO_WAITLIST);
  const [hasAgreedBetaLicense, setHasAgreedBetaLicense] = useState(
    Boolean(cachedState.hasAgreedLicense)
  );
  const [allFeaturesExpired, setAllFeaturesExpired] = useState(false);
  const [isFirstTimeBinding, setIsFirstTimeBinding] = useState(false);
  const [hasAvailableBetaFeatures, setHasAvailableBetaFeatures] =
    useState(hasJoinedBetaProgram);
  const [installStatuses, setInstallStatuses] = useState<
    Partial<Record<RouteID, BetaFeatureInstallStatus>>
  >(cachedState.installStatuses ?? {});
  const installingInFlight = useRef<Set<RouteID>>(new Set());
  const abortPollRef = useRef<Set<RouteID>>(new Set());
  const promotionFeatures = useRef<RouteID[]>([]);

  const betaProgramConfig =
    (hyp['BetaProgramConfig'] as BetaProgramConfig) ?? {};
  const { online } = useWinRTNetwork();
  const patchCachedState = useMemoizedFn(
    (patch: Partial<BetaProgramCacheState>) =>
      setItem(BETA_PROGRAM_CACHE_KEY, {
        ...getItem(BETA_PROGRAM_CACHE_KEY),
        ...patch,
      })
  );

  const showActivateNow = useMemo(
    () => !hasAgreedBetaLicense || !isLoggedIn || !hasJoinedBetaProgram,
    [hasAgreedBetaLicense, hasJoinedBetaProgram, isLoggedIn]
  );
  const { useSubscription: useUpdateStatusSubscription } = useEvent(
    'VantageService.UpdateStatusEvent'
  );

  const offlineWebFeatures = new Set<string>(
    String(hyp['WebAppAlwaysOffline'] ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  useEffect(() => {
    patchCachedState({ installStatuses });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installStatuses]);

  const markJoinedBetaProgram = useMemoizedFn(() => {
    patchCachedState({ hasJoined: true });
    setHasJoinedBetaProgram(true);
  });

  const setInstallStatus = useMemoizedFn(
    (key: RouteID, status: BetaFeatureInstallStatus) => {
      setInstallStatuses((prev) =>
        prev[key] === status ? prev : { ...prev, [key]: status }
      );
    }
  );

  const installUpdate = useMemoizedFn(() =>
    sendContract({
      command: 'TriggerInstall',
      contract: 'Dependency',
    }).catch(noop)
  );

  const updateNow = useMemoizedFn(() =>
    sendContract({
      command: 'CheckUpdate',
      contract: 'Dependency',
    }).catch(noop)
  );

  const forceUpdate = useMemoizedFn(async () => {
    await installUpdate();
    await sleep(500);
    await updateNow();
    await sleep(500);
    await installUpdate();
  });

  const checkInstalledApp = useMemoizedFn((installedApp: string) =>
    evalDeviceFilter({ 'InstalledApps.Any': installedApp }).catch(() => false)
  );

  const isFeatureActivated = useMemoizedFn(async (key: RouteID) => {
    const binding = betaProgramConfig.featureBindings?.[key];
    if (!binding) return true;

    const addins = Array.isArray(binding.addin) ? binding.addin : [binding.addin];
    const addinReady = (await Promise.all(addins.map(checkInstalledApp))).every(
      Boolean
    );
    if (!addinReady) return false;

    if (!offlineWebFeatures.has(binding.name)) return true;
    if (!binding.webapp) return true;
    return checkInstalledApp(binding.webapp);
  });

  const triggerWebAppDownload = useMemoizedFn(async () => {
    let alreadyUpdating = false;
    const result = await Promise.race([
      sendContract({
        command: 'TriggerUpdate',
        contract: 'Vantage.UpdateUI',
      })
        .then(() => true)
        .catch((error) => {
          if (error.errorcode === UI_ALREADY_UPDATING) {
            alreadyUpdating = true;
            return true;
          }
          return false;
        }),
      sleep(30_000).then(() => false),
    ]);
    if (!result) {
      throw new Error('webapp trigger timeout');
    }
    if (!alreadyUpdating) {
      (globalThis as any).VantageStub?.refreshVantage(
        'apply-latest-webapp-without-reload'
      );
    }
  });

  const triggerFeatureInstall = useMemoizedFn(async (key: RouteID) => {
    const binding = betaProgramConfig.featureBindings?.[key];
    if (!binding?.registryKey) return false;
    const written = await Unstable_setRegistryValue(
      USER_TAGS_REGISTRY_LOCATION,
      binding.registryKey,
      'true',
      'String'
    ).catch(() => false);
    if (!written) return false;

    const needsWebApp =
      offlineWebFeatures.has(binding.name) && Boolean(binding.webapp);
    try {
      await Promise.all([
        forceUpdate(),
        needsWebApp ? triggerWebAppDownload() : Promise.resolve(),
      ]);
    } catch {
      return false;
    }
    return true;
  });

  const resetFeatureRegistryKeys = useMemoizedFn(async () => {
    const bindings = Object.values(
      betaProgramConfig.featureBindings ?? {}
    ) as BetaFeatureBinding[];
    await Promise.all(
      bindings
        .filter((binding) => binding.registryKey)
        .map((binding) =>
          Unstable_setRegistryValue(
            USER_TAGS_REGISTRY_LOCATION,
            binding.registryKey,
            '',
            'String'
          ).catch(noop)
        )
    );
    forceUpdate().catch(noop);
  });

  const waitForActivation = useMemoizedFn(async (key: RouteID) => {
    abortPollRef.current.add(key);

    const pollPromise = (async () => {
      for (let attempt = 0; attempt < INSTALL_RETRY_MAX; attempt += 1) {
        if (!abortPollRef.current.has(key)) return false;
        const activated = await isFeatureActivated(key);
        if (!abortPollRef.current.has(key)) return false;
        if (activated) return true;
        await sleep(INSTALL_RETRY_DELAY_MS);
      }
      return false;
    })();

    const timeoutPromise = new Promise<boolean>((resolve) =>
      setTimeout(() => resolve(false), TRIGGER_UPDATE_TIMEOUT_MS)
    );

    const result = await Promise.race([pollPromise, timeoutPromise]);
    abortPollRef.current.delete(key);
    return result;
  });

  const installFeatureIfNeeded = useMemoizedFn(async (key: RouteID) => {
    if (installingInFlight.current.has(key)) return;
    installingInFlight.current.add(key);

    try {
      const readyBeforeInstall = await isFeatureActivated(key);
      if (readyBeforeInstall) {
        setInstallStatus(key, 'activated');
        return;
      }

      setInstallStatus(key, 'installing');

      const triggered = await triggerFeatureInstall(key);
      if (!triggered) {
        setInstallStatus(key, 'installFailed');
        return;
      }

      const activated = await waitForActivation(key);
      if (activated) {
        setInstallStatus(key, 'activated');
        return;
      }
      setInstallStatus(key, 'installFailed');
    } finally {
      installingInFlight.current.delete(key);
    }
  });

  const triggerBetaInstalls = useMemoizedFn(async (keys: RouteID[]) => {
    const uniqueKeys = Array.from(new Set(keys));
    await Promise.all(uniqueKeys.map((key) => installFeatureIfNeeded(key)));
  });

  useUpdateStatusSubscription((eventArgs) => {
    const payload = JSON.parse(eventArgs || '{}') as { Status?: string };
    if (payload.Status === 'Complete') {
      forceUpdate();
    }
    if (payload.Status === 'Complete' || payload.Status === 'Uptodate') {
      const availableKeys = new Set(
        (betaFeatures ?? []).filter((f) => f.available).map((f) => f.key)
      );
      triggerBetaInstalls(
        Object.entries(installStatuses)
          .filter(
            ([key, status]) =>
              status === 'installing' && availableKeys.has(key as RouteID)
          )
          .map(([key]) => key as RouteID)
      );
    }
  });
  const betaFeatureIds = new Set(BETA_FEATURES.map((f) => f.route));

  const syncBetaFeatures = useMemoizedFn(
    (boundFeatures: Awaited<ReturnType<typeof getBoundFeatures>>) => {
      const result: Partial<Record<RouteID, boolean>> = BETA_FEATURES.reduce(
        (acc, i) => ({ ...acc, [i.id]: false }),
        {}
      );

      const mappedFeatures: BetaFeatureInfo[] = boundFeatures
        .filter((feature) => betaFeatureIds.has(feature.featureKey as RouteID))
        .filter(
          (feature) =>
            !deviceIneligibleKeys.includes(feature.featureKey as RouteID)
        )
        .map((feature) => {
          result[feature.featureKey as RouteID] = feature.available;
          return {
            available: feature.available,
            endTime: feature.expiresAt,
            key: feature.featureKey as RouteID,
            remaining: feature.remaining,
          };
        });
      const betaConfig = hyp['BetaProgramConfig'] as {
        expiredFeatureRemainDays?: number;
      };
      const graceMs =
        (betaConfig?.expiredFeatureRemainDays ?? 3) * 24 * 60 * 60 * 1000;
      const nowInEndTimeTz = dayjs().valueOf();
      const nextFeatures = mappedFeatures.filter(
        (f) =>
          f.available ||
          (f.endTime != null &&
            nowInEndTimeTz - f.endTime >= 0 &&
            nowInEndTimeTz - f.endTime <= graceMs)
      );
      setBetaFeatures(nextFeatures);
      if (nextFeatures.some((f) => f.available) && allFeaturesExpired) {
        setAllFeaturesExpired(false);
      }
      updateCaps(result);
      return nextFeatures;
    }
  );

  const syncBatchResults = useMemoizedFn(
    (bindRes: Awaited<ReturnType<typeof batchBindFeatures>>) => {
      const existingFeatures = (betaFeatures ?? []).filter(
        (feature) => feature.available
      );
      const mergedFeatureMap = new Map<RouteID, BetaFeatureInfo>(
        existingFeatures.map((feature) => [feature.key, feature])
      );

      bindRes
        .filter((item) => item.success && item.result)
        .map((item) => item.result!)
        .map((r) => {
          const feature: BetaFeatureInfo = {
            available: r.available,
            endTime: r.expiresAt,
            key: r.featureKey as RouteID,
            remaining: r.remaining,
          };
          if (feature.available) {
            mergedFeatureMap.set(feature.key, feature);
          }
          return feature;
        });

      const nextFeatures = Array.from(mergedFeatureMap.values());
      const result: Partial<Record<RouteID, boolean>> = BETA_FEATURES.reduce(
        (acc, i) => ({ ...acc, [i.id]: mergedFeatureMap.has(i.id) }),
        {}
      );
      setBetaFeatures(nextFeatures);
      updateCaps(result);
      return nextFeatures;
    }
  );

  const refreshWaitlistRecord = useMemoizedFn(async () => {
    try {
      const res: WaitlistRecordResponse = await getWaitlistRecord();
      const next: WaitlistState = res
        ? { expiresAt: res.record.expiresAt, status: res.record.status }
        : NO_WAITLIST;
      const inWaitlist = next.status !== null;
      setWaitlist(next);
      setBetaWaitlistState(inWaitlist).catch(noop);
      return inWaitlist;
    } catch {
      return false;
    }
  });

  const batchBindAndSyncFeatures = useMemoizedFn(
    async (featureKeys: RouteID[]) => {
      if (featureKeys.length === 0) {
        return {
          hasAnyFailed: false,
          hasNewBindSuccess: false,
          httpErrorCode: undefined as string | undefined,
        };
      }

      let httpErrorCode: string | undefined;

      try {
        const bindRes = await batchBindFeatures(featureKeys, info.os.country);
        const hasNewBindSuccess = bindRes.some((item) => item.success);
        const hasAnyFailed = bindRes.some((item) => !item.success);

        if (!hasNewBindSuccess) {
          return { hasAnyFailed, hasNewBindSuccess: false, httpErrorCode };
        }

        const nextFeatures = syncBatchResults(bindRes);
        const keysToInstall = bindRes
          .filter((item) => item.success && item.result?.available)
          .map((item) => item.result!.featureKey as RouteID)
          .filter((key) => nextFeatures.some((feature) => feature.key === key));
        triggerBetaInstalls(keysToInstall);
        markJoinedBetaProgram();
        mergeBoundFeatures(
          bindRes.filter((item) => item.success).map((item) => item.result!)
        );
        return { hasAnyFailed, hasNewBindSuccess: true, httpErrorCode };
      } catch (e) {
        httpErrorCode =
          typeof e === 'object' && e !== null && 'cause' in e
            ? (e as { cause?: { message?: string } }).cause?.message
            : undefined;
        return {
          hasAnyFailed: true,
          hasNewBindSuccess: false,
          httpErrorCode,
        };
      }
    }
  );

  useEffect(() => {
    if (!boundFeatures) {
      return;
    }
    const currentFeatures = syncBetaFeatures(boundFeatures);
    if (hasJoinedBetaProgram) {
      patchCachedState({ hasJoined: true });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasAvailableBetaFeatures(true);
      triggerBetaInstalls(
        currentFeatures.filter((feature) => feature.available).map((f) => f.key)
      );
    }
    setAllFeaturesExpired(
      hasJoinedBetaProgram && !currentFeatures.some((f) => f.available)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundFeatures, hasJoinedBetaProgram, deviceIneligibleKeys]);

  const bindBetaFeatures = useMemoizedFn(
    async (): Promise<BindBetaFeaturesResult> => {
      const isFirstTime = !hasJoinedBetaProgram;
      if (isFirstTime) {
        setIsFirstTimeBinding(true);
      }

      const unboundFeatureKeys = promotionFeatures.current.filter(
        (key) => !boundFeatureKeys.includes(key)
      );
      if (unboundFeatureKeys.length === 0) {
        if (isFirstTime) {
          setIsFirstTimeBinding(false);
        }
        return {
          errorKind: null,
          hasNewBindSuccess: false,
          isFirstTimeSuccess: false,
        };
      }
      const bindRes = await batchBindAndSyncFeatures(unboundFeatureKeys);

      if (isFirstTime) {
        setIsFirstTimeBinding(false);
      }

      if (bindRes.hasNewBindSuccess) {
        setWaitlist(NO_WAITLIST);
        setBetaWaitlistState(false).catch(noop);
        joinBetaProgram().catch(noop);
        return {
          errorKind: null,
          hasNewBindSuccess: true,
          isFirstTimeSuccess: isFirstTime,
        };
      }

      if (hasJoinedBetaProgram) {
        return {
          errorKind: null,
          hasNewBindSuccess: false,
          isFirstTimeSuccess: false,
        };
      }

      const inWaitlist = await refreshWaitlistRecord();
      if (inWaitlist) {
        return {
          errorKind: 'betaFull',
          hasNewBindSuccess: false,
          isFirstTimeSuccess: false,
        };
      }

      const isTryAgain =
        bindRes.httpErrorCode === '500' || bindRes.httpErrorCode === '429';
      return {
        errorKind: isTryAgain ? 'tryAgain' : 'concluded',
        hasNewBindSuccess: false,
        isFirstTimeSuccess: false,
      };
    }
  );

  const checkFeatureAvailable = useMemoizedFn(
    async (id: string): Promise<CheckFeatureAvailableResult> => {
      try {
        const res = await getBoundFeatures(id);

        if (res.length && res[0].available) {
          return { available: true, reason: null };
        }

        refreshBoundFeatures();
        return { available: false, reason: 'Expired' };
      } catch {
        refreshBoundFeatures();
        return { available: false, reason: 'ApiError' };
      }
    }
  );

  const agreeBetaLicense = useMemoizedFn(() => {
    patchCachedState({ hasAgreedLicense: true, hasExited: false });
    setHasAgreedBetaLicense(true);
  });

  const leaveBetaProgram = useMemoizedFn(() => {
    setWaitlist(NO_WAITLIST);
    setBetaWaitlistState(false).catch(noop);
    batchUnbindFeatures().catch(noop);
    resetFeatureRegistryKeys();
    patchCachedState({
      hasAgreedLicense: false,
      hasExited: true,
      hasJoined: false,
      installStatuses: {},
    });
    setHasAgreedBetaLicense(false);
    setBetaFeatures([]);
    setHasJoinedBetaProgram(false);
    setInstallStatuses({});
  });

  useEffect(() => {
    promotionFeatures.current = eligibleFeatures.map(
      (f) => f.featureKey as RouteID
    );
    if (eligibleFeatures.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasAvailableBetaFeatures(true);
    }
  }, [eligibleFeatures]);

  useUpdateEffect(() => {
    
    if (!isLoggedIn) {
      patchCachedState({
        hasJoined: false,
        installStatuses: {},
      });
      setHasJoinedBetaProgram(false);
      setBetaFeatures([]);
      setWaitlist(NO_WAITLIST);
      return;
    }
  }, [isLoggedIn, userGuid]);

  useEffect(() => {
    if (isLoggedIn && online) {
      refreshWaitlistRecord();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, online]);

  const bindUnboundInFlight = useRef(false);
  const bindUnboundPromotionFeatures = useMemoizedFn(async () => {
    if (!hasJoinedBetaProgram || bindUnboundInFlight.current) {
      return;
    }
    if (!bindingsReady) {
      return;
    }
    const unbound = promotionFeatures.current.filter(
      (key) => !boundFeatureKeys.includes(key)
    );
    if (unbound.length === 0) {
      return;
    }
    bindUnboundInFlight.current = true;
    try {
      await batchBindAndSyncFeatures(unbound);
    } finally {
      bindUnboundInFlight.current = false;
    }
  });

  return {
    agreeBetaLicense,
    allFeaturesExpired,
    betaFeatures,
    bindBetaFeatures,
    bindUnboundPromotionFeatures,
    checkFeatureAvailable,
    hasAgreedBetaLicense,
    hasAvailableBetaFeatures:
      hasAvailableBetaFeatures && betaFeatureIds.size > 0,
    installStatuses,
    isFirstTimeBinding,
    leaveBetaProgram,
    retryFeatureInstall: installFeatureIfNeeded,
    showActivateNow,
    triggerBetaInstalls,
    waitlistExpiresAt: waitlist.expiresAt,
    waitlistStatus: waitlist.status,
  };
};
