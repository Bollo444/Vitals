import { GlobalContext } from '@contexts/global';
import { useAppVersion } from '@hooks/useAppVersion';
import { useShellPostRequest } from '@hooks/useShellRequest';
import { useShell } from '@vantage/core-hooks';
import { snakeCase } from 'es-toolkit/compat';
import { useContext } from 'react';

export const useSendSurvey = () => {
  const { info } = useContext(GlobalContext);
  const { hw, os } = info;
  const shell = useShell();
  const appName = import.meta.env.PUBLIC_APP_NAME;
  const { appVersion: appVer } = useAppVersion();
  const shellPostRequest = useShellPostRequest();

  const collectExtraData: () => Record<string, string> = () => ({
    brand: hw.brand,
    container: appName,
    container_version: appVer,
    did: hw.deviceId,
    family: hw.family,
    geo: os.country,
    lang: os.locale,
    mtm: hw.mtm,
    os: os.name,
    os_version: os.version.join('.'),
    send_time: String(Math.floor(new Date().getTime() / 1000)),
    shell_version: shell.version,
    subbrand: hw.subBrand,
  });

  const send: (
    url: string,
    data: SurveyFormData & {
      fillTime: string;
      reason: SurveyReason;
      version: string;
    }
  ) => Promise<boolean> = (url, data) => {
    const raw = {
      ...collectExtraData(),
      ...data,
      fill_time: data.fillTime,
      reason: snakeCase(data.reason),
    };
    const formData = new URLSearchParams(Object.entries(raw));

    return shellPostRequest(url, {
      content: formData.toString(),
      mediaType: 'application/x-www-form-urlencoded',
    })
      .then(() => true)
      .catch(() => false);
  };

  return { send };
};
