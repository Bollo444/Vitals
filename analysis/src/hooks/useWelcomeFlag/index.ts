import { setRegistryValue } from '@vantage/core-bridge';
import { useLocalForage } from '@vantage/core-hooks';

export const useWelcomeFlag = () => {
  const { setItem } = useLocalForage();

  const updateFlag = () => {
    const state = { showed: true };
    setItem('[LocalStorageKey] WelcomeState', state);
    setRegistryValue(
      'HKEY_CURRENT_USER\\Software\\Lenovo\\VantageService\\AddinData\\LenovoCompanionAppAddin\\AutoLaunch',
      'WelcomeStatus',
      JSON.stringify(state),
      'REG_SZ'
    );
  };

  return {
    updateFlag,
  };
};
