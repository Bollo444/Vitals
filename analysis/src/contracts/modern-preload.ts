import { sendContract } from '@vantage/core-bridge';

const AppName = 'VantageConsumer';
export const getEntitledAppList = (
  deviceId: string,
  appVersion: string
): Promise<{ appList: ModernPreloadApp[] }> => {
  const isEntitledRequest = {
    appName: AppName,
    appVersion,
    deviceId,
  };
  const contractEntitledApps = {
    contract: 'ImController',
    command: 'Get-EntitledApps',
    payload: isEntitledRequest,
  };

  return sendContract(contractEntitledApps);
};

export const getIsEntitled = (
  deviceId: string,
  appVersion: string
): Promise<{ result: boolean }> => {
  const isEntitledRequest = {
    appName: AppName,
    appVersion,
    deviceId,
  };
  const contractGetIsEntitled = {
    contract: 'ImController',
    command: 'Is-Entitled',
    payload: isEntitledRequest,
  };
  return sendContract(contractGetIsEntitled);
};

interface InstallAppsRequest {
  appID: string;
  status: string;
}

export const installEntitledApp = (
  deviceId: string,
  appList: InstallAppsRequest[],
  progressCallback: (appList: ModernPreloadApp[]) => void,
  cancelHandler: CancelHandler,
  appVersion: string
): Promise<{ appList: ModernPreloadApp[] }> => {
  const entitledAppsRequest = {
    appName: AppName,
    appVersion,
    deviceId,
    appList,
  };

  const contractInstallEntitledApps = {
    contract: 'ImController',
    command: 'Install-EntitledApps',
    payload: entitledAppsRequest,
  };
  return sendContract(
    contractInstallEntitledApps,
    (progressResponse) => {
      const response = progressResponse.payload.appList;
      progressCallback(response);
    },
    cancelHandler
  );
};

export const getAppsRedemptionCodes = (
  deviceId: string,
  appIdList: RedemptionRequest[],
  appVersion: string
): Promise<{ appList: ModernPreloadApp[]; udcVersion: string }> => {
  const requestPayload = {
    appName: AppName,
    appVersion,
    deviceId,
    appList: appIdList,
  };
  const contract = {
    contract: 'ImController',
    command: 'Get-AppsRedemptionCodes',
    payload: requestPayload,
  };
  return sendContract(contract);
};

export type AppStatus =
  | 'downloaded'
  | 'downloading'
  | 'installed'
  | 'installing'
  | 'not installed';

export type DiaplayStatus = AppStatus | 'failed_install';

interface RedemptionRequest {
  appID: string;
}

export interface CancelHandler {
  cancel: () => boolean;
}

export interface ModernPreloadApp {
  actionLabel?: string;
  appID: string;
  status: AppStatus;
  progress?: any;
  title?: string;
  thumbnail?: string;
  company?: string;
  version?: string;
  size?: string; // in response from IMC, it is uint decimal value, the unit of size value is bytes.
  udcId?: string; // in response from IMC, it is partNum
  filters?: string;
  name?: string;
  verbose?: string;
  activationCode?: string;
  redemptionURL?: string;
  swHomePageURL?: string;
  licAgreementURL?: string;
  category?: string;
  partNum: string;
  isChecked?: boolean;
  hiddenCharacters?: string;
  isCheckDisabled?: boolean;
}
