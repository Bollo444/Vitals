import { useBatteryHealthInfo } from '@components/battery-card/use-battery-health.ts';
import { GlobalContext } from '@contexts/global.ts';
import { SummaryInfoContext } from '@contexts/summary-info.ts';
import { useLogger } from '@hooks/useLogger';
import { useNavigate } from '@hooks/useNavigate';
import { IconButtonOwnProps } from '@vantage/ampersand-ui/IconButton';
import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type BatteryWarrantyState = 'AlmostExpired' | 'Expired' | 'InWarranty';

interface BatteryWarrantyInfo {
  isAvailable?: boolean;
  lastFetchTime: string | undefined;
  sn: string;
  mtm: string;
  type: string;
  batteryWarrantyState: BatteryWarrantyState;
  ddActionName: string;
  serverToday: string;
  tooltipTitle: string;
  iframeUrl?: string;
  sbty: {
    start: string;
    end: string;
    duration?: number;
    remainingDays: number;
    remainingMonths: number;
    status: string;
    upgrade?: [];
    statusLevel?: string;
  };
  warranty: {
    start: string;
    end: string;
    duration?: [];
    remainingDays: number;
    remainingMonths: number;
    status: [];
  };
}

export const useBatteryWarrantyStatus = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { batteryHealthInfo } = useBatteryHealthInfo();
  const { summaryInfo } = useContext(SummaryInfoContext);
  const { info } = useContext(GlobalContext);
  const { hw } = info;
  const { trace } = useLogger();

  const [warrantyInfo, updateWarrantyInfo] = useState<BatteryWarrantyInfo>({
    isAvailable: false,
    lastFetchTime: undefined,
    batteryWarrantyState: 'InWarranty',
    ddActionName: 'Battery warranty on Dashboard: In warranty',
    sn: '',
    mtm: '',
    type: '',
    serverToday: '',
    iframeUrl: '',
    tooltipTitle: t('battery.warranty.tooltip', {
      warrantyStatus: t('battery.warranty.tooltip.inwarranty'),
    }),
    sbty: {
      start: '',
      end: '',
      duration: 0,
      remainingDays: 0,
      remainingMonths: 0,
      status: '',
      upgrade: [],
      statusLevel: '',
    },
    warranty: {
      start: '',
      end: '',
      duration: [],
      remainingDays: 0,
      remainingMonths: 0,
      status: [],
    },
  });

  const [iconBtnColor, setIconBtnColor] =
    useState<IconButtonOwnProps['color']>('error');

  const colorMap: Record<string, IconButtonOwnProps['color']> = {
    AlmostExpired: 'warning',
    Expired: 'error',
    InWarranty: 'primary',
  };

  useEffect(() => {
    if (warrantyInfo) {
      setIconBtnColor(colorMap[String(warrantyInfo.batteryWarrantyState)]);
    }
  });

  const clickIcon = () => {
    navigate('/device/device-settings/power');
  };

  const handleBatteryWarrantyInfo = () => {
    if (
      summaryInfo.batteryWarrantyInfo !== null &&
      summaryInfo.batteryWarrantyInfo.sbty?.statusLevel
    ) {
      const ret = { ...warrantyInfo, ...summaryInfo.batteryWarrantyInfo };
      const { remainingMonths, status } = ret.sbty;

      ret.isAvailable = true;
      if (status === 'OOW') {
        ret.batteryWarrantyState = 'Expired';
        ret.ddActionName = 'Battery warranty on Dashboard: Expired';
        ret.tooltipTitle = t('battery.warranty.tooltip', {
          warrantyStatus: t('battery.warranty.tooltip.expired'),
        });
      } else if (remainingMonths < 6) {
        ret.batteryWarrantyState = 'AlmostExpired';
        ret.ddActionName = 'Battery warranty on Dashboard: Almost expired';
        ret.tooltipTitle = t('battery.warranty.tooltip', {
          warrantyStatus: t('battery.warranty.tooltip.almostExpired'),
        });
      } else {
        ret.batteryWarrantyState = 'InWarranty';
        ret.ddActionName = 'Battery warranty on Dashboard: In warranty';
        ret.tooltipTitle = t('battery.warranty.tooltip', {
          warrantyStatus: t('battery.warranty.tooltip.inwarranty'),
        });
      }
      if (ret && ret.batteryWarrantyState) {
        if (ret.batteryWarrantyState === 'AlmostExpired') {
          setIconBtnColor('warning');
        } else if (warrantyInfo.batteryWarrantyState === 'InWarranty') {
          setIconBtnColor('primary');
        } else {
          setIconBtnColor('error');
        }
      }
      updateWarrantyInfo(ret);
    }
  };

  useEffect(() => {
    trace(
      `useBatteryWarrantyStatus isCDDevice: ${hw.isCDDevice} isAvailable: ${batteryHealthInfo.isAvailable} isNotSupportBattery: ${batteryHealthInfo.isNotSupportBattery} batteryWarrantyInfo: ${JSON.stringify(summaryInfo.batteryWarrantyInfo)}`
    );
    if (
      !hw.isCDDevice &&
      batteryHealthInfo.isAvailable &&
      !batteryHealthInfo.isNotSupportBattery &&
      summaryInfo.batteryWarrantyInfo
    ) {
      handleBatteryWarrantyInfo();
    }
  }, [batteryHealthInfo, summaryInfo.batteryWarrantyInfo]);

  return {
    clickIcon,
    iconBtnColor,
    warrantyInfo,
  };
};
