import { IframeModal } from '@components/iframe-modal';
import { GlobalContext } from '@contexts/global';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useDialog } from '@hooks/useDialog';
import { useLogger } from '@hooks/useLogger';
import { useNavigate } from '@hooks/useNavigate';
import { useNotification } from '@hooks/useNotification';
import { useSummaryInfo } from '@hooks/useSummaryInfo';
import GppBadIcon from '@mui/icons-material/GppBad';
import GppGoodIcon from '@mui/icons-material/GppGood';
import GppMaybeIcon from '@mui/icons-material/GppMaybe';
import { SvgIcon } from '@vantage/ampersand-ui';
import {
  useLanguages,
  useLocalForageState,
  useSanitizeUrl,
  useWinRTNetwork,
} from '@vantage/core-hooks';
import { useMemoizedFn, useUpdateEffect } from 'ahooks';
import dayjs from 'dayjs';
import { toLower } from 'es-toolkit/compat';
import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';

export type WarrantyStatusIconColor =
  | 'error'
  | 'info'
  | 'inherit'
  | 'success'
  | 'warning';

interface CardUIMap {
  desc: string;
  ringIcon: typeof SvgIcon;
  ringIconColor: WarrantyStatusIconColor;
  ringText: string;
}

interface ResponseWarrantyDataType {
  currentStartDate: string;
  endDate: string;
  maxDuration: number;
  remainingDays: number;
  remainingMonths: number;
  startDate: string;
  systemDate: string;
  warrantyStatusV2:
    | 'in warranty'
    | 'out of warranty'
    | 'reinstatement in progress';
}
type UnitType = 'days' | 'months';
interface warrantyInfoType {
  isLessThan3Months: boolean;
  remainingPercent: number;
  remainingTime: {
    unit: UnitType;
    value: number;
  };
}
type WarrantyStatusType =
  | 'activated'
  | 'expired'
  | 'reinstatement'
  | 'unavailable';

const getDefaultWarrantyInfo = (
  status: Extract<WarrantyStatusType, 'expired' | 'unavailable'>
): warrantyInfoType => {
  return {
    isLessThan3Months: status === 'expired',
    remainingPercent: 0,
    remainingTime: {
      unit: 'days',
      value: 0,
    },
  };
};

const dayjsTool = () => {
  return {
    diffValue: (unit: UnitType, start: string, end: string) => {
      const startDay = dayjs(start);
      const endDay = dayjs(end);
      return endDay.diff(startDay, unit);
    },
    isGreatThan: (
      unit: 'day' | 'month',
      start: string,
      end: string | undefined
    ) => {
      const startDay = dayjs(start);
      const endDay = dayjs(end);
      return endDay.isAfter(startDay.add(1, unit));
    },
  };
};

const formatWarrantyData = (data: null | ResponseWarrantyDataType) => {
  if (!data) {
    return {
      apiWarrantyInfo: null,
      apiWarrantyStatus: null,
    };
  }
  let fromEndMonths = 0;
  let fromEndDays = 0;
  let _fromStartDays = 0;
  let remainingPercent = 0;
  let fromStartDays = 0;
  let warrantyInfo: warrantyInfoType;
  let warrantyStatus: WarrantyStatusType;
  const warrantyStatusInfo = toLower(data?.warrantyStatusV2) ?? 'unavailable';
  switch (warrantyStatusInfo) {
    case 'in warranty':
      fromEndMonths = dayjsTool().diffValue(
        'months',
        data.systemDate,
        data.endDate
      );
      fromEndDays = dayjsTool().diffValue(
        'days',
        data.systemDate,
        data.endDate
      );
      _fromStartDays = dayjsTool().diffValue(
        'days',
        data.currentStartDate,
        data.endDate
      );
      remainingPercent = (fromEndDays / _fromStartDays) * 100;
      warrantyStatus = 'activated';
      // If it's longer than or equal to one month and less than one year, it's in month(s)
      // If it's longer than or equal to one day and less than one month, it's in day(s)
      if (dayjsTool().isGreatThan('month', data.systemDate, data.endDate)) {
        warrantyInfo = {
          isLessThan3Months: fromEndMonths <= 3,
          remainingPercent,
          remainingTime: {
            unit: 'months',
            value: fromEndMonths,
          },
        };
      } else {
        warrantyInfo = {
          isLessThan3Months: true,
          remainingPercent,
          remainingTime: {
            unit: 'days',
            value: fromEndDays,
          },
        };
      }
      break;
    case 'out of warranty':
      warrantyStatus = 'expired';
      warrantyInfo = getDefaultWarrantyInfo('expired');
      break;
    case 'reinstatement in progress':
      fromStartDays = dayjsTool().diffValue(
        'days',
        data.systemDate,
        data.currentStartDate
      );
      warrantyStatus = 'reinstatement';
      warrantyInfo = {
        isLessThan3Months: false,
        remainingPercent: 0,
        remainingTime: {
          unit: 'days',
          value: fromStartDays,
        },
      };
      break;
  }
  return {
    apiWarrantyInfo: warrantyInfo,
    apiWarrantyStatus: warrantyStatus,
  };
};

export const useWarrantyCard = () => {
  const apiRoot = import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT;
  const navigate = useNavigate();
  const sanitizeUrl = useSanitizeUrl();
  const defaultLocalCache = {
    systemDate: '',
    warrantyInfo: getDefaultWarrantyInfo('unavailable'),
    warrantyStatus: 'unavailable',
  };
  const [loadStatus, setLoadStatus] = useState<boolean>(false);
  const [localCacheData, setLocalCacheData] = useLocalForageState(
    '[LocalStorageKey] WarrantyCard',
    defaultLocalCache
  );
  const { hyp, info } = useContext(GlobalContext);
  const warrantyUrl = `${apiRoot}/warrantylookup?sn=${info.hw?.serialnumber}&mtm=${info.hw?.mtm}&upgrade&cid=ww:apps:pikjhe&utm_source=Companion&utm_medium=Native&utm_campaign=Warranty&source=COMPANION`;

  const { requesting, setRequesting, setSummaryInfo, summaryInfo } =
    useContext(SummaryInfoContext);

  const { requestParams, requestSummaryInfo } = useSummaryInfo();

  const { t } = useTranslation();
  const language = useLanguages(info.os.locale);
  const { online } = useWinRTNetwork();
  const dialog = useDialog();
  const logger = useLogger();
  const notification = useNotification();

  const { apiWarrantyInfo, apiWarrantyStatus } = formatWarrantyData(
    summaryInfo.warrantyData
  );
  const warrantyStatus: WarrantyStatusType = online
    ? apiWarrantyStatus ||
      ((localCacheData?.warrantyStatus ||
        defaultLocalCache.warrantyStatus) as WarrantyStatusType)
    : 'unavailable';
  const warrantyInfo =
    warrantyStatus === 'unavailable'
      ? defaultLocalCache.warrantyInfo
      : apiWarrantyInfo ||
        localCacheData?.warrantyInfo ||
        defaultLocalCache.warrantyInfo;
  const systemDate =
    summaryInfo.warrantyData?.systemDate || localCacheData?.systemDate;
  const lastUpdatedTooltip = `${t('warranty.lastUpdated')}${
    systemDate && dayjs(systemDate).isValid()
      ? new Intl.DateTimeFormat(language, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(dayjs(systemDate).toDate())
      : '--'
  }`;

  const calcMap = (): CardUIMap => {
    switch (warrantyStatus) {
      case 'activated':
        return {
          desc: formatRemainingTime(warrantyInfo),
          ringIcon: warrantyInfo?.isLessThan3Months
            ? GppMaybeIcon
            : GppGoodIcon,
          ringIconColor: warrantyInfo?.isLessThan3Months ? 'warning' : 'info',

          ringText: t('warranty.active'),
        };
      case 'expired':
        return {
          desc: t('warranty.expired'),
          ringIcon: GppBadIcon,
          ringIconColor: 'error',
          ringText: t('warranty.expired'),
        };
      case 'reinstatement':
        return {
          desc: formatReinstatementTime(warrantyInfo),
          ringIcon: GppMaybeIcon,
          ringIconColor: 'success',
          ringText: t('warranty.reinstatementInProgress'),
        };
      case 'unavailable':
      default:
        return {
          desc: t('warranty.warrantyUnavailable'),
          ringIcon: GppBadIcon,
          ringIconColor: 'inherit',
          ringText: t('warranty.unavailable'),
        };
    }
  };

  const formatRemainingTime = (warrantyInfo: warrantyInfoType) => {
    if (warrantyInfo?.remainingTime) {
      const { unit, value } = warrantyInfo.remainingTime;
      switch (unit) {
        case 'days':
          return value > 1
            ? t('warranty.active.dayRemaining.days', {
                value,
              })
            : `${t('warranty.active.dayRemaining.one')}`;
        case 'months':
          return value > 1
            ? `${t('warranty.active.monthRemaining.months', {
                value,
              })}`
            : t('warranty.active.monthRemaining.one');
      }
    }
    return '';
  };

  const formatReinstatementTime = (warrantyInfo: warrantyInfoType) => {
    if (warrantyInfo?.remainingTime) {
      const { value } = warrantyInfo.remainingTime;

      return value > 1
        ? t('warranty.reinstatementInProgress.dayActivation.days', {
            value,
          })
        : `${t('warranty.reinstatementInProgress.dayActivation.one')}`;
    }
    return '';
  };

  const openUpgradeWarrantyUrl = useMemoizedFn(() => {
    const upgradeWarrantyUrl = sanitizeUrl(
      `${apiRoot}/upgradewarranty?serial=${info.hw.serialnumber}&mtm=${info.hw.mtm}&source=companion`
    );
    return dialog.openDialog(IframeModal, {
      childrenProps: {
        name: `WarrantyUpgrade`,
        url: upgradeWarrantyUrl,
      },
      disableClose: true,
    });
  });

  const [refreshKey, setRefreshKey] = useState(1);
  const contextMenuItems = [
    {
      action: () => navigate('/support/warranty-upgrade'),
      capability: !hyp['VirtualExpert'],
      id: 'warranty.contextMenuItem.warrantyUpgrade',
      label: 'warranty.contextMenuItem.warrantyUpgrade',
    },
    {
      action: async () => {
        setRefreshKey((prev) => prev + 1);
        setRequesting(true);
        try {
          const data = await requestSummaryInfo(requestParams);
          if (!data.warrantyData) {
            throw new Error('Warranty refresh returned no warranty data');
          }
          setSummaryInfo(data);
        } catch (error) {
          logger.error(error instanceof Error ? error.message : String(error));
          notification.notify({
            color: 'error',
            title: t('warranty.refreshFailed'),
            type: 'warranty-refresh',
          });
        } finally {
          setRequesting(false);
        }
      },
      capability: true,
      disabled: !online || requesting,
      id: 'warrantyContextMenu-refresh',
      label: 'warranty.contextMenuItem.refresh',
    },
  ].filter(({ capability }) => capability);

  const onUpgradeClick = () => {
    if (hyp['VirtualExpert'] === true) {
      openUpgradeWarrantyUrl();
    } else if (info.hw.isArm) {
      window.open(warrantyUrl, '_blank', 'noopener noreferrer');
    } else {
      navigate('/support/support-services', {
        state: { search: '?action=upgradewarranty' },
      });
    }
  };

  useItemLoadStatus(
    'f',
    'WarrantyCard',
    {
      warrantyStatus,
    },
    loadStatus
  );

  useUpdateEffect(() => {
    if (!requesting) {
      if (apiWarrantyInfo && apiWarrantyStatus) {
        setLocalCacheData({
          systemDate: summaryInfo.warrantyData?.systemDate ?? '',
          warrantyInfo: apiWarrantyInfo,
          warrantyStatus: apiWarrantyStatus,
        });
      }
      setLoadStatus(true);
    }
  }, [requesting]);
  const mapData = calcMap();
  const remainingTimeDesc = mapData?.desc;

  return {
    contextMenuItems,
    isRefreshing: online && requesting,
    isShowUpgradeButton:
      !!remainingTimeDesc && warrantyStatus !== 'unavailable',
    lastUpdatedTooltip,
    nearExpired: warrantyInfo?.isLessThan3Months,
    onUpgradeClick,
    ProgressRingIcon: mapData?.ringIcon,
    progressRingText: mapData?.ringText,
    refreshKey,
    remainingTimeDesc,
    remainingWarrantyPercent: warrantyInfo?.remainingPercent ?? 0,
    ringIconColor: mapData?.ringIconColor,
    warrantyInfo,
  };
};
