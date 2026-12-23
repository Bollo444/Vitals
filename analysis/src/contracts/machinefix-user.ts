import { sendContract } from '@vantage/core-bridge';

export const checkMachineFixCapability = async (): Promise<boolean | null> => {
  let result = null;

  try {
    const res = await sendContract({
      command: 'Get-Capability',
      contract: 'Vantage.MachineFixUser',
    });
    result = res.status > 0 && res.supportedfeatures.length > 0;
  } catch {
    // ignore
  }

  return result;
};

export const getMachineFixFeature = async (): Promise<boolean> => {
  const res = await sendContract({
    command: 'Get-MachineFixFeature',
    contract: 'Vantage.MachineFixUser',
  });
  return res.enable === 1;
};

export const setMachineFixFeature = async (val: boolean) => {
  await sendContract({
    command: 'Set-MachineFixFeature',
    contract: 'Vantage.MachineFixUser',
    payload: { enable: val ? 1 : 0 },
  });
};
