import { StringNumber } from '@components/battery-card/battery';
import { getThinkBatteryInfo } from '@components/battery-card/getBatteryThinkInfo.ts';
import { GlobalContext } from '@contexts/global';
import { getBatteryInformation } from '@contracts/battery';
import { useLogger } from '@hooks/useLogger';
import { useMount } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router';

export const batteryStatusGood = 1;
const batteryStatusFair = 2;
const batteryStatusPoor = 3;
const batteryStatusCritical = 4;

export const mapBatteryStatusToConditionName: Record<
  number,
  'Critical' | 'Fair' | 'Good' | 'Poor'
> = {
  1: 'Good',
  2: 'Fair',
  3: 'Poor',
  4: 'Critical',
};

interface batteryHealthInfo {
  batteryStatus: number;
  isAvailable: boolean;
  isBatteryError: boolean;
  isNotSupportBattery: boolean;
  isPowerDriverMissing: boolean;
}

export const useBatteryHealthInfo = () => {
  const { trace } = useLogger();
  const navigate = useNavigate();
  const [batteryHealthInfo, setBatteryHealthInfo] = useState<batteryHealthInfo>(
    {
      batteryStatus: batteryStatusGood,
      isAvailable: false,
      isBatteryError: false,
      isNotSupportBattery: false,
      isPowerDriverMissing: false,
    }
  );
  const { info } = useContext(GlobalContext);
  const { hw } = info;

  const compareCapacity = (target: number, full: number): number => {
    if (target > full) {
      return 100;
    }
    if (target <= 0 || full <= 0) {
      return 0;
    }
    return Math.floor((target / full) * 100);
  };

  const calculateBatteryStatus = (
    fullChargeCapacity: StringNumber,
    designCapacity: StringNumber
  ) => {
    return (
      [
        [0, batteryStatusCritical],
        [20, batteryStatusPoor],
        [40, batteryStatusFair],
        [80, batteryStatusGood],
      ] as [number, number][]
    ).reduce<number>((acc, cur) => {
      return compareCapacity(+fullChargeCapacity, +designCapacity) >= cur[0]
        ? cur[1]
        : acc;
    }, batteryStatusCritical);
  };

  const getBatteryHealthInfo = async () => {
    let status = batteryStatusGood;

    let isBatteryError = false;
    let isNotSupportBattery = false;
    let isPowerDriverMissing = false;

    if (hw.machineType === 1) {
      const thinkBatteryInfo = await getThinkBatteryInfo();
      thinkBatteryInfo.batteryList.map((batteryInfo) => {
        const fullChargeCapacity =
          Number(batteryInfo.batteryHealth) < 3
            ? +batteryInfo.fullChargeCapacity
            : 0;
        const designCapacity =
          Number(batteryInfo.batteryHealth) < 3
            ? +batteryInfo.designCapacity
            : 0;
        const currentStatus = calculateBatteryStatus(
          fullChargeCapacity,
          designCapacity
        );
        status = Math.max(currentStatus, status);

        if (thinkBatteryInfo.isPowerDriverMissing) {
          isPowerDriverMissing = true;
        }
        batteryInfo.batteryCondition.forEach((condition) => {
          if (condition.toLocaleLowerCase() === 'permanenterror') {
            isBatteryError = true;
          } else if (condition.toLocaleLowerCase() === 'unsupportedbattery') {
            isNotSupportBattery = true;
          }
        });
        trace(
          `battery card machineType: 1 batteryHealth: ${batteryInfo.batteryHealth}, fullChargeCapacity： ${fullChargeCapacity}, designCapacity：${designCapacity}, currentStatus：${currentStatus}, batteryCondition：${batteryInfo.batteryCondition}`
        );
      });
    } else {
      const response = await getBatteryInformation().catch(() => null);
      trace('use battery health get battery health info result is ', response);
      if (!response || isEmpty(response.batteryList)) {
        return null;
      }

      response.batteryList.map((batteryInfo) => {
        const currentStatus = calculateBatteryStatus(
          batteryInfo.fullChargeCapacity,
          batteryInfo.designCapacity
        );
        status = Math.max(currentStatus, status);
        if ('2' === batteryInfo.batteryHealth) {
          isBatteryError = true;
        } else if ('3' === batteryInfo.batteryHealth) {
          isNotSupportBattery = true;
        }
        trace(
          `battery card fullChargeCapacity： ${batteryInfo.fullChargeCapacity}, designCapacity：${batteryInfo.designCapacity}, currentStatus：${currentStatus}, batteryHealth：${batteryInfo.batteryHealth}`
        );
      });
    }

    return {
      batteryStatus: status,
      isAvailable: true,
      isBatteryError: isBatteryError,
      isNotSupportBattery: isNotSupportBattery,
      isPowerDriverMissing: isPowerDriverMissing,
    } as batteryHealthInfo;
  };

  const clickIcon = () => {
    navigate('/device/device-settings/power');
  };

  useMount(async () => {
    const batteryInfo = await getBatteryHealthInfo();
    if (batteryInfo) {
      setBatteryHealthInfo(batteryInfo);
    }
  });

  return { batteryHealthInfo, clickIcon };
};
