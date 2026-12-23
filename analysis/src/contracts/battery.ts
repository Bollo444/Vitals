import { BatteryInformationResponse } from '@components/battery-card/battery';
import { sendContract } from '@vantage/core-bridge';

////storage indicates that the battery is in conservation mode
export const getConservationModeInfo = () => {
  return sendContract({
    contract: 'SystemManagement.BatteryMgmt',
    command: 'Get-BatteryChargeMode',
    payload: '',
  }).then(
    ({ settingList }: { settingList: [{ key: string; value: string }] }) => {
      const batteryCharge = settingList.find(
        (i) => i.key === 'BatteryChargeMode'
      );
      return batteryCharge ? batteryCharge.value : 'Normal';
    }
  );
};

export const getBatteryInformation: () => Promise<BatteryInformationResponse> =
  () =>
    sendContract({
      contract: 'SystemInformation.Battery',
      command: 'Get-BatteryInformation',
    });
