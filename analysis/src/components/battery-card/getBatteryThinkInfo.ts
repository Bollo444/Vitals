import { Battery, StringNumber } from '@vantage/lena/src/types/battery.types.ts';

export interface WinrtBatteryInfo {
  ChargeRateInMilliwatts: number;
  DesignCapacityInMilliwattHours: number;
  FullChargeCapacityInMilliwattHours: number;
  RemainingCapacityInMilliwattHours: number;
  Status: number;
  winrtReportNull: boolean;
}

export interface ThinkBatteryInfo
  extends Pick<
    Battery,
    'batteryHealth' | 'chargeStatus' | 'designCapacity' | 'firstUseDate' | 'fullChargeCapacity' | 'remainingChargeCapacity'
  > {
  acAdapterStatus: StringNumber;
  batteryCondition: Array<string>;
  winrtReportNull: boolean;
}

export type BatteryInfo = Battery | ThinkBatteryInfo;

export interface BatteryInformationThinkResponse {
  batteryList: ThinkBatteryInfo[];
  time?: number;
  isPowerDriverMissing: Boolean;
}

const PowerClient = new VantageShellExtension.PowerClient() as any;
let acAdapterStatus = 'Supported';

const getChargeStatus = (battnum: number, isacattached: boolean) => {
  // 0 - no activity
  // 1 - charging
  // 2 - discharging
  // 3 - discharging ac attached
  // -1 - error
  // -2 - not installed
  let chargestatus = 0;
  const ret = PowerClient.clientGetChargeStatus(battnum);
  if (ret.value === 0) {
    if (ret.out_value === 2 && isacattached) {
      chargestatus = 3; // if charge status is discharging and ac attached
    } else if (ret.out_value > 2 || ret.out_value < -2) {
      // checking for out of range
      chargestatus = -1; // if chargestatus returns error state from driver
    } else {
      chargestatus = ret.out_value; // values of error and not installed will catch here
    }
  }
  return chargestatus;
};

const getBatteryHealthStatus = (battnum: number) => {
  // Return values
  // Green = 0,
  // Yellow = 1,
  // Red = 2,
  // Invalid = 3,
  // NotInstalled = 4,
  // Error = 5
  let status = 3;
  const ret = PowerClient.clientGetHealthStatus(battnum);
  if (ret.value === 0) {
    if (ret.IsCapable) {
      status = ret.out_value;
    }
  }
  return status;
};

const getBatteryCondition = (battnum: number) => {
  // Normal = 0
  // HighTemperature = 1
  // UnsupportedBattery = 2
  // TrickleCharge = 4
  // OverheatedBattery = 8
  // PermanentError = 16
  // NonThinkPadBattery = 32
  // WrongAcAdapter = 64
  // HardwareAuthenticationError = 128
  // NonLenovoUsbPowerAdapter = 256
  const conditionllist = [1, 2, 4, 8, 16, 32, 64, 128, 256];
  const conditions = [];
  const ret = PowerClient.clientGetCondition(battnum);
  if (ret.value === 0) {
    if (ret.out_value === 0) {
      conditions.push(0);
    } else {
      conditionllist.forEach((element) => {
        if ((element & ret.out_value) === element) {
          conditions.push(element);
        }
      });
    }
  }

  const conditionStringList = [];

  // WrongAcAdapter will e checked first to update acadapterstatus even if condition is normal
  if (conditions.indexOf(64) !== -1) {
    acAdapterStatus = 'NotSupported';
  } else {
    acAdapterStatus = 'Supported';
  }

  if (conditions.indexOf(0) !== -1) {
    conditionStringList.push('Normal');
    return conditionStringList;
  }

  // HighTemperature && !OverheatedBattery
  if (conditions.indexOf(1) !== -1 && conditions.indexOf(8) === -1) {
    conditionStringList.push('HighTemperature');
  }
  // UnsupportedBattery
  if (conditions.indexOf(2) !== -1) {
    conditionStringList.push('UnsupportedBattery');
  }
  // TrickleCharge
  if (conditions.indexOf(4) !== -1) {
    conditionStringList.push('TrickleCharge');
  }
  // OverheatedBattery
  if (conditions.indexOf(8) !== -1) {
    conditionStringList.push('OverheatedBattery');
  }
  // PermanentError
  if (conditions.indexOf(16) !== -1) {
    conditionStringList.push('PermanentError');
  }
  // HardwareAuthenticationError
  // Do not put NonThinkPadBattery if HardwareAuthenticationError is present
  if (conditions.indexOf(128) !== -1) {
    conditionStringList.push('UnsupportedBattery'); // HardwareAuthenticationError
  } else if (conditions.indexOf(32) !== -1 || conditions.indexOf(2) !== -1) {
    // NonThinkPadBattery
    conditionStringList.push('UnsupportedBattery'); // NonThinkPadBattery
  }
  // NonLenovoUsbPowerAdapter
  if (conditions.indexOf(256) !== -1) {
    conditionStringList.push('NonLenovoUsbPowerAdapter');
  }

  return conditionStringList;
};

const getRemainingChargeCapacity = (battnum: number) => {
  let capacity = 0;
  const ret = PowerClient.clientGetRemainingCapacity(battnum);
  if (ret.value === 0) {
    if (ret.out_value > 0) capacity = ret.out_value;
  }
  return capacity;
};
const getFullChargeCapacity = (battnum: number) => {
  let capacity = 0;
  const ret = PowerClient.clientGetFullChargeCapacity(battnum);
  if (ret.value === 0) {
    if (ret.out_value > 0) capacity = ret.out_value;
  }
  return capacity;
};

const getFirstUsedDate = (battnum: number) => {
  let date = null;
  const ret = PowerClient.clientGetFirstUsedDate(battnum);
  if (ret.value === 0) {
    const dateArray = ret.out_value.split('-');
    if (dateArray.length === 3) {
      const year = Number(dateArray[0]);
      const month = Number(dateArray[1] - 1);
      const day = Number(dateArray[2]);
      date = new Date(year, month, day);
    }
  }
  return date;
};

const getDesignCapacity = (battnum: number) => {
  let capacity = 0;
  const ret = PowerClient.clientGetDesignCapacity(battnum);
  if (ret.value === 0) {
    if (ret.out_value > 0) capacity = ret.out_value;
  }
  return capacity;
};

export const getBatteryThinkInfo = (
  battnum: number,
  isAcAtached: boolean
): ThinkBatteryInfo | null => {
  const ret = PowerClient.updateSmartBatteryStatus(battnum);
  if (ret !== 0) return null;

  // const retPowerInfo = getPowerInfo(battnum);
  const chargestatus = getChargeStatus(battnum, isAcAtached);
  let battHealth = getBatteryHealthStatus(battnum) || 0;
  const condArray = getBatteryCondition(battnum);

  if (chargestatus === -2) battHealth = 4;
  if (battHealth < 3) {
    return {
      chargeStatus: chargestatus,
      remainingChargeCapacity: getRemainingChargeCapacity(battnum),
      fullChargeCapacity: getFullChargeCapacity(battnum),
      firstUseDate: getFirstUsedDate(battnum),
      designCapacity: getDesignCapacity(battnum),
      batteryHealth: battHealth,
      acAdapterStatus: acAdapterStatus,
      batteryCondition: condArray,
      winrtReportNull: false,
    };
  }
  return {
    chargeStatus: chargestatus,
    remainingChargeCapacity: 0,
    fullChargeCapacity: 0,
    firstUseDate: '',
    designCapacity: 0,
    batteryHealth: battHealth,
    acAdapterStatus: acAdapterStatus,
    batteryCondition: condArray,
    winrtReportNull: false,
  };
};

export const getThinkBatteryInfo = async () => {
  const batteryList: WinrtBatteryInfo[] = [];

  const acAttachedStatus =
    Windows.System.Power.PowerManager.powerSupplyStatus !== 0;

  const battery = Windows.Devices.Power.Battery;
  const selector = battery.getDeviceSelector();

  const devinfoCollection =
    await Windows.Devices.Enumeration.DeviceInformation.findAllAsync(selector);
  const batteryCount = devinfoCollection.length;

  const promises = devinfoCollection.map((info) =>
    battery.fromIdAsync(info.id)
  );
  const batteries = await Promise.all(promises);

  batteries.forEach((res) => {
    const report = res.getReport();
    if (report) {
      batteryList.push({
        ChargeRateInMilliwatts: report.chargeRateInMilliwatts,
        DesignCapacityInMilliwattHours: report.designCapacityInMilliwattHours,
        FullChargeCapacityInMilliwattHours:
          report.fullChargeCapacityInMilliwattHours,
        RemainingCapacityInMilliwattHours:
          report.remainingCapacityInMilliwattHours,
        Status: report.status,
        winrtReportNull: false,
      });
    } else {
      batteryList.push({
        ChargeRateInMilliwatts: 0,
        DesignCapacityInMilliwattHours: 100,
        FullChargeCapacityInMilliwattHours: 100,
        RemainingCapacityInMilliwattHours: 80,
        Status: 0,
        winrtReportNull: true,
      });
    }
  });

  const batteryInformation = {
    batteryList: [],
    isPowerDriverMissing: false,
  } as BatteryInformationThinkResponse;

  for (let i = 1; i <= batteryCount; i++) {
    const batteryInfo = getBatteryThinkInfo(i, acAttachedStatus);
    if (null == batteryInfo) {
      const winrtBatteryInfo = batteryList[i - 1];
      const winrtThinkPadBatteryInfo: ThinkBatteryInfo = {
        chargeStatus: -2,
        remainingChargeCapacity:
          winrtBatteryInfo.RemainingCapacityInMilliwattHours,
        fullChargeCapacity: winrtBatteryInfo.FullChargeCapacityInMilliwattHours,
        firstUseDate: '',
        designCapacity: winrtBatteryInfo.DesignCapacityInMilliwattHours,
        batteryHealth: 0,
        acAdapterStatus: 'Supported',
        batteryCondition: [],
        winrtReportNull: winrtBatteryInfo.winrtReportNull,
      };
      batteryInformation.batteryList.push(winrtThinkPadBatteryInfo);
      batteryInformation.isPowerDriverMissing = true;
    } else {
      batteryInformation.batteryList.push(batteryInfo);
    }
  }
  return batteryInformation;
};
