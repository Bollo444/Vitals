import { GlobalContext } from '@contexts/global';
import { getConservationModeInfo } from '@contracts/battery';
import { useLogger } from '@hooks/useLogger';
import { useNavigate } from '@hooks/useNavigate';
import Battery20Icon from '@mui/icons-material/Battery20';
import Battery30Icon from '@mui/icons-material/Battery30';
import Battery50Icon from '@mui/icons-material/Battery50';
import Battery60Icon from '@mui/icons-material/Battery60';
import Battery80Icon from '@mui/icons-material/Battery80';
import Battery90Icon from '@mui/icons-material/Battery90';
import BatteryAlertIcon from '@mui/icons-material/BatteryAlert';
import BatteryCharging20Icon from '@mui/icons-material/BatteryCharging20';
import BatteryCharging30Icon from '@mui/icons-material/BatteryCharging30';
import BatteryCharging50Icon from '@mui/icons-material/BatteryCharging50';
import BatteryCharging60Icon from '@mui/icons-material/BatteryCharging60';
import BatteryCharging80Icon from '@mui/icons-material/BatteryCharging80';
import BatteryCharging90Icon from '@mui/icons-material/BatteryCharging90';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import { SvgIconTypeMap } from '@vantage/ampersand-ui/SvgIcon';
import { type OverridableComponent } from '@vantage/ampersand-ui/OverridableComponent';
import { ROUTER_MAP } from '@routes/config';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItemLoadStatus } from '../app-event/use-send-app-event';

dayjs.extend(duration);

const useHumanReadableTime = () => {
  const { t } = useTranslation();

  const getHumanReadableRemainingTime = (time: number) => {
    // 31536000000 = 1000 * 60 * 60 * 24 * 365 = 1 year
    if (time >= 31536000000) return '';
    const d = dayjs.duration(time, 'milliseconds');
    const remainDays = d.days();
    const remainHours = d.hours() + 24 * remainDays;
    const remainMins = d.minutes();
    return remainHours > 0
      ? t('battery.hoursMinsRemaining', { remainHours, remainMins })
      : t('battery.minutesRemaining', { remainMins });
  };

  return { getHumanReadableRemainingTime };
};

export const useBatteryCard = () => {
  const p = window.Windows.System.Power.PowerManager;
  const { getHumanReadableRemainingTime } = useHumanReadableTime();
  const { trace } = useLogger();
  const { t } = useTranslation();
  const { info } = useContext(GlobalContext);
  const { hw } = info;

  const isBatteryAvailable = () => p.batteryStatus !== 0;
  const getChargedPercent = () =>
    isBatteryAvailable() ? p.remainingChargePercent : -1;
  const getRemainingTime = () =>
    isBatteryAvailable()
      ? getHumanReadableRemainingTime(p.remainingDischargeTime)
      : '';
  const [chargedPercent, setChargedPercent] =
    useState<number>(getChargedPercent());
  const [humanReadableRemainingTime, setHumanReadableRemainingTime] =
    useState<string>(getRemainingTime());
  const [chargedInfo, updateChargedInfo] = useState({
    isACMode: isBatteryAvailable() && p.powerSupplyStatus !== 0,
    isCharging: isBatteryAvailable() && p.batteryStatus === 3,
    isConservation: false,
    isThreshold: false,
  });

  const getConservationMode = async () => {
    const ret = {
      isConservation: false,
      isThreshold: false,
    };
    if (hw.machineType === 1) {
      const powerClient = new VantageShellExtension.PowerClient();
      const thresholdInfo = powerClient.clientGetChargeThresholdInfo(1);

      ret.isThreshold =
        thresholdInfo.value === 0 && thresholdInfo.iscapable
          ? thresholdInfo.isenabled
          : false;
    } else {
      ret.isConservation = await getConservationModeInfo()
        .then((res) => res?.toLowerCase())
        .then((res) => res === 'storage')
        .catch(() => false);
    }
    trace(`getConservationMode ${JSON.stringify(ret)}`);
    return ret;
  };

  const chargingStatus = useMemo(() => {
    const { isACMode, isCharging, isConservation, isThreshold } = chargedInfo;
    const safeChargedPercent = Number.isFinite(chargedPercent)
      ? chargedPercent
      : -1;
    trace(
      `battery charging  isCharging is ${isCharging} isACMode is ${isACMode} and isConservation is ${isConservation}, isThreshold is ${isThreshold}`
    );

    const result: {
      desc: string;
      icon: null | OverridableComponent<SvgIconTypeMap<object, 'svg'>>;
      iconColor: 'error' | 'info' | 'inherit' | 'warning';
      iconText: string;
    } = {
      desc: humanReadableRemainingTime,
      icon: null,
      iconColor: 'inherit',
      iconText: '',
    };

    if (safeChargedPercent < 0) {
      result.icon = BatteryAlertIcon;
      result.iconColor = 'warning';
      return result;
    }

    const batteryChargingIconRanges = [
      [100, BatteryChargingFullIcon],
      [81, BatteryCharging90Icon],
      [61, BatteryCharging80Icon],
      [51, BatteryCharging60Icon],
      [41, BatteryCharging50Icon],
      [31, BatteryCharging30Icon],
      [11, BatteryCharging20Icon],
      [0, BatteryAlertIcon],
    ] as const;

    const batteryIconRanges = [
      [100, BatteryFullIcon],
      [81, Battery90Icon],
      [61, Battery80Icon],
      [51, Battery60Icon],
      [41, Battery50Icon],
      [31, Battery30Icon],
      [11, Battery20Icon],
      [0, BatteryAlertIcon],
    ] as const;

    if (isACMode) {
      result.icon =
        batteryChargingIconRanges.find(
          ([threshold]) => safeChargedPercent >= threshold
        )?.[1] ?? BatteryAlertIcon;
      if (isCharging) {
        result.desc = t('battery.charging.valuechanged', {
          chargedPercent: safeChargedPercent,
        });
        result.iconText = t('battery.charging');
      } else if (safeChargedPercent === 100) {
        result.desc = result.iconText = t('battery.fullyCharged');
      } else if (isThreshold) {
        result.desc = result.iconText = t(
          'battery.plugin.notcharging.thinkpad'
        );
      } else if (isConservation) {
        result.desc = result.iconText = t('battery.plugin.notcharging.idea');
      } else if (safeChargedPercent >= 95) {
        result.desc = result.iconText = t('battery.charging.noActivity');
      }
    } else {
      result.icon =
        batteryIconRanges.find(([threshold]) => safeChargedPercent >= threshold)
          ?.[1] ?? BatteryAlertIcon;
      if (safeChargedPercent >= 10 && safeChargedPercent < 20) {
        result.iconText = t('battery.charge', {
          status: t('battery.charge.low'),
        });
      }
      if (safeChargedPercent < 10) {
        result.iconText = t('battery.charge', {
          status: t('battery.charge.verylow'),
        });
      }
    }

    result.iconColor =
      safeChargedPercent > 30
        ? 'info'
        : safeChargedPercent > 10
          ? 'warning'
          : 'error';

    return result;
  }, [chargedInfo, humanReadableRemainingTime, chargedPercent, t, trace]);

  useMount(() => {
    const e1 = 'BatteryStatusChanged';
    const e2 = 'PowerSupplyStatusChanged';
    const e3 = 'RemainingChargePercentChanged';
    const e4 = 'RemainingDischargeTimeChanged';

    const f1 = () => {
      trace(
        `BatteryStatusChanged Event powerSupplyStatus: ${p.powerSupplyStatus} batteryStatus: ${p.batteryStatus}`
      );
      getConservationMode().then((res) => {
        updateChargedInfo({
          isACMode: isBatteryAvailable() && p.powerSupplyStatus !== 0,
          isCharging: isBatteryAvailable() && p.batteryStatus === 3,
          isConservation: res.isConservation,
          isThreshold: res.isThreshold,
        });
      });
    };

    const f3 = () => {
      setChargedPercent(getChargedPercent());
    };
    const f4 = () => {
      setHumanReadableRemainingTime(getRemainingTime());
    };

    getConservationMode().then((res) => {
      updateChargedInfo({
        isACMode: isBatteryAvailable() && p.powerSupplyStatus !== 0,
        isCharging: isBatteryAvailable() && p.batteryStatus === 3,
        isConservation: res.isConservation,
        isThreshold: res.isThreshold,
      });
    });

    p.addEventListener(e1, f1);
    p.addEventListener(e2, f1);
    p.addEventListener(e3, f3);
    p.addEventListener(e4, f4);

    return () => {
      p.removeEventListener(e1, f1);
      p.removeEventListener(e2, f1);
      p.removeEventListener(e3, f3);
      p.removeEventListener(e4, f4);
    };
  });

  useItemLoadStatus('f', 'BatteryCard');

  return {
    chargedPercent,
    chargingStatus,
  };
};

export const useBatteryContextMenuItems = () => {
  const navigate = useNavigate();

  return useMemo(() => {
    return ROUTER_MAP['Power'].disabled === false
      ? [
          {
            action: () => {
              navigate('/device/device-settings/power');
            },
            id: 'batteryContextMenu-deviceSettings',
            label: 'battery.settings',
            metrics: {
              name: 'Battery.BatterySettings',
            },
          },
        ]
      : [];
  }, [navigate]);
};
