import Activation from '@components/activation';
import { useSendAppEvent } from '@components/app-event/use-send-app-event';
import Login4BetaFeature from '@components/beta-feature';
import BetaExitConfirm from '@components/beta-feature/exit-confirm';
import BetaLicenseAgreementConfirm from '@components/beta-feature/license-agreement-confirm';
import { MenuInfo } from '@components/navigation/navigation-config';
import { BETA_FEATURES } from '@components/navigation/navigations';
import { BetaFeaturesContext } from '@contexts/beta-features';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { NavigationContext } from '@contexts/navigation';
import {
  BetaFeatureInfo,
  BetaFeatureInstallStatus,
  BindBetaFeaturesResult,
  useBetaProgram,
} from '@hooks/useBetaFeatures/use-beta-program';
import { useDialog } from '@hooks/useDialog';
import { getLocationState, useNavigate } from '@hooks/useNavigate';
import { useNotification } from '@hooks/useNotification';
import { ROUTER_MAP } from '@routes/config';
import { useLocalForage, useWinRTNetwork } from '@vantage/core-hooks';
import { useCreation, useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { debounce } from 'es-toolkit/function';
import {
  ChangeEvent,
  MouseEventHandler,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { subAppInfoMap } from './use-sub-app-page';

export interface FeatureCardProps {
  action: MouseEventHandler;
  actionAreaDisabled?: boolean;
  badge?: string;
  caption: string;
  disabled?: boolean;
  icon: NonNullable<MenuInfo['icon']>['default'];
  iconDisabled?: boolean;
  id: string;
  pageName: string;
  statusCaption?: string;
  statusContent?: ReactNode;
  titleKey: string;
}

const SEEN_OFFICIAL_KEY = '[LocalStorageKey] SeenOfficialFeatures';

export const useUtilities = (name: string, rootRouteId: RouteID) => {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { secondaryMenu } = useContext(NavigationContext);
  const { isLoggedIn } = useContext(LoginContext);
  const { hyp } = useContext(GlobalContext);
  const { getItem, setItem } = useLocalForage();
  const newOfficialIds = useCreation(() => {
    const seen = (getItem(SEEN_OFFICIAL_KEY) as null | string[]) ?? [];
    return (
      (hyp['BetaProgramConfig'] as { officialFeatures?: { id: string }[] })
        ?.officialFeatures ?? []
    )
      .map((f) => f.id)
      .filter((id) => !seen.includes(id));
  }, []);
  const { bindingsReady } = useContext(BetaFeaturesContext);
  const {
    agreeBetaLicense,
    allFeaturesExpired,
    betaFeatures,
    bindBetaFeatures,
    bindUnboundPromotionFeatures,
    checkFeatureAvailable,
    hasAgreedBetaLicense,
    hasAvailableBetaFeatures,
    installStatuses,
    isFirstTimeBinding,
    leaveBetaProgram,
    retryFeatureInstall,
    showActivateNow,
    waitlistExpiresAt,
    waitlistStatus,
  } = useBetaProgram();
  const notificationImp = useNotification();
  const sendAppEvent = useSendAppEvent();
  const dialog = useDialog();
  const toActivateAllFeatures = useRef(false);
  const prevInstallStatuses = useRef<typeof installStatuses>({});
  const BETA_FEATURE_IDS = useCreation(
    () => BETA_FEATURES.map((i) => i.id),
    []
  );
  const { online } = useWinRTNetwork();

  const formatDateAsMmmDyyyy = (value: Date | number | string) =>
    new Date(value).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const to = (routeId: RouteID, url?: string) => () => {
    navigate(url ?? ROUTER_MAP[routeId!].path);
  };
  const isVisible = (routeId: RouteID) =>
    routeId in ROUTER_MAP && ROUTER_MAP[routeId].disabled === false;
  const createCard = (items: MenuInfo[]) =>
    items.map((item) => {
      const route = ROUTER_MAP[item.route!];
      const subAppInfo = route.subApp
        ? subAppInfoMap.find((info) => info.id === route.subApp)
        : undefined;

      const icon = subAppInfo?.icon ?? item.icon?.default;

      if (!icon) {
        throw new Error(`Missing icon for route: ${item.route}`);
      }

      return {
        action: to(item.route!),
        caption: t(`${name}.${item.route!.toLowerCase()}.caption`),
        icon,
        id: item.route!,
        titleKey: subAppInfo?.displayName ?? item.label,
        visible: isVisible(item.route!),
      };
    });

  const cards = useMemo(() => {
    if (!secondaryMenu) return [];
    const subItems = secondaryMenu.child
      .filter((i) => i.id !== rootRouteId && i.route)
      .filter((i) => !BETA_FEATURE_IDS.includes(i.id));

    return createCard(subItems).map((card) => ({
      ...card,
      badge:
        card.visible && newOfficialIds.includes(card.id) ? t('new') : undefined,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondaryMenu, newOfficialIds]);

  const betaFeatureMap = useMemo(
    () => new Map(betaFeatures!.map((feature) => [feature.key, feature])),
    [betaFeatures]
  );

  const getBetaTimeCaption = useMemoizedFn((betaInfo?: BetaFeatureInfo) => {
    if (!betaInfo?.endTime) return '';
    const date = formatDateAsMmmDyyyy(betaInfo.endTime);
    return t(
      betaInfo.available
        ? 'betaProgram.claim.expired'
        : 'betaProgram.claim.expiredOn',
      { date }
    );
  });

  const betaCards = useMemo(() => {
    const matchedBetaFeatures = BETA_FEATURES.filter((feature) =>
      betaFeatureMap.has(feature.id)
    );

    const betaFeatureCards = createCard(matchedBetaFeatures);

    return betaFeatureCards.map((card) => {
      const betaInfo = betaFeatureMap.get(card.id);
      const available = betaInfo?.available ?? false;
      const installStatus = available
        ? (installStatuses[card.id] ?? 'installing')
        : 'activated';

      return {
        ...card,
        available,
        disabled: !available || installStatus === 'installing',
        installStatus,
        statusCaption: getBetaTimeCaption(betaInfo),
      };
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [betaFeatureMap, installStatuses]);

  const waitlistState = showActivateNow ? waitlistStatus : null;

  const betaSwitchLabel = useMemo(() => {
    if (waitlistState === 'WAITING') {
      return t('betaProgram.waitlist.waiting');
    }
    if (waitlistState === 'RESERVED' && waitlistExpiresAt) {
      return t('betaProgram.waitlist.reserved', {
        date: formatDateAsMmmDyyyy(waitlistExpiresAt),
      });
    }
    return t(`betaProgram.switch.${showActivateNow ? 'disabled' : 'enabled'}`);
  }, [showActivateNow, t, waitlistExpiresAt, waitlistState]);

  const betaSwitchDisabled = isFirstTimeBinding || waitlistState === 'WAITING';

  const handleBetaError = useMemoizedFn(
    (errorKind: NonNullable<BindBetaFeaturesResult['errorKind']>) => {
      const keyMap: Record<typeof errorKind, string> = {
        betaFull: 'betaProgram.error.betaFull',
        concluded: 'betaProgram.error.concluded',
        tryAgain: 'betaProgram.error.tryAgain',
      };

      notificationImp.notify({
        color: 'error',
        title: t(keyMap[errorKind]),
        type: 'bind-failed',
      });
    }
  );

  const activateAllBetaFeatures = useMemoizedFn(async () => {
    try {
      const bindRes = await bindBetaFeatures();

      if (bindRes.errorKind) {
        handleBetaError(bindRes.errorKind);
        return;
      }

      if (bindRes.isFirstTimeSuccess) {
        notificationImp.notify({
          color: 'success',
          title: t('betaProgram.tip.firstActivationSuccess'),
          type: 'beta-program-first-activation-success',
        });
      }
    } catch {
      handleBetaError('tryAgain');
    }
  });

  const openBetaLicenseAgreementDialog = () => {
    dialog.openDialog(BetaLicenseAgreementConfirm, {
      childrenProps: {
        onAgree: () => {
          agreeBetaLicense();
          dialog.closeDialog();

          if (!isLoggedIn) {
            toActivateAllFeatures.current = true;
            dialog.openDialog(Login4BetaFeature, { disableClose: true });
            return;
          }

          activateAllBetaFeatures();
        },
      },
      dialogProps: {
        sx: {
          '& .AmpDialog-paper': {
            maxHeight: 'calc(100% - 16px)',
          },
        },
      },
      disableClose: true,
    });
  };

  const exitBetaProgram = useMemoizedFn(() => {
    leaveBetaProgram();
    dialog.closeDialog();
  });

  const openExitBetaProgramDialog = useMemoizedFn(() => {
    dialog.openDialog(BetaExitConfirm, {
      childrenProps: {
        onConfirm: exitBetaProgram,
      },
      disableClose: true,
    });
  });

  const onActivateNowClickImpl = useMemoizedFn(() => {
    if (!hasAgreedBetaLicense) {
      openBetaLicenseAgreementDialog();
      return;
    }

    if (!isLoggedIn) {
      toActivateAllFeatures.current = true;
      dialog.openDialog(Login4BetaFeature, { disableClose: true });
      return;
    }

    activateAllBetaFeatures();
  });

  const onActivateNowClick = useMemo(
    () =>
      debounce(() => onActivateNowClickImpl(), 2000, { edges: ['leading'] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const betaCardActionImpl = debounce(
    (item: {
      action: () => void;
      id: string;
      installStatus: BetaFeatureInstallStatus;
    }) => {
      if (item.installStatus === 'installFailed') {
        sendBetaInstallMetric(item.id as RouteID, 'retry');
        retryFeatureInstall(item.id as RouteID);
        return;
      }
      checkFeatureAvailable(item.id).then((res) => {
        if (res.available) {
          item.action();
          return;
        }
        handleBetaError(res.reason === 'Expired' ? 'concluded' : 'tryAgain');
      });
    },
    2000,
    { edges: ['leading'] }
  );

  const sendBetaInstallMetric = useMemoizedFn(
    (featureId: RouteID, status: 'installFail' | 'retry') => {
      sendAppEvent({
        payload: {
          c: 1,
          d: 0,
          n: 'BetaFeature.Install',
          p: JSON.stringify({ feature: featureId }),
          r: status,
        },
        type: 'task-action',
      });
    }
  );

  const betaCardAction = useMemoizedFn((item) => () => {
    if (item.disabled) {
      return;
    }
    betaCardActionImpl(item);
  });

  const onBetaProgramToggle = useMemoizedFn(
    (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
      if (checked) {
        onActivateNowClick();
        return;
      }
      openExitBetaProgramDialog();
    }
  );

  useEffect(() => {
    Object.entries(installStatuses).forEach(([featureId, status]) => {
      if (
        status === 'installFailed' &&
        prevInstallStatuses.current[featureId as RouteID] !== 'installFailed'
      ) {
        sendBetaInstallMetric(featureId as RouteID, 'installFail');
      }
    });
    prevInstallStatuses.current = installStatuses;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installStatuses]);

  useUpdateEffect(() => {
    if (isLoggedIn && toActivateAllFeatures.current) {
      activateAllBetaFeatures();
      toActivateAllFeatures.current = false;
    }
  }, [isLoggedIn]);

  useMount(() => {
    const locationState = getLocationState();
    const urlParams = new URLSearchParams(locationState?.search);
    if (urlParams.get('unlock') === '__smartmute') {
      dialog.openDialog(Activation, { disableClose: true });
    }
  });

  useEffect(() => {
    bindUnboundPromotionFeatures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasAvailableBetaFeatures, bindingsReady]);

  useEffect(() => {
    const newly = cards.filter((c) => c.badge).map((c) => c.id);
    if (!newly.length) return;
    const seen = (getItem(SEEN_OFFICIAL_KEY) as null | string[]) ?? [];
    const toAdd = newly.filter((id) => !seen.includes(id));
    if (!toAdd.length) return;
    setItem(SEEN_OFFICIAL_KEY, [...seen, ...toAdd]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards]);

  return {
    allFeaturesExpired,
    betaCardAction,
    betaCards,
    betaSwitchDisabled,
    betaSwitchLabel,
    cards,
    hasAgreedBetaLicense,
    hasAvailableBetaFeatures,
    isFirstTimeBinding,
    onActivateNowClick,
    onBetaProgramToggle,
    online,
    openBetaLicenseAgreementDialog,
    openExitBetaProgramDialog,
    pathname,
    showActivateNow,
    waitlistState,
  };
};
