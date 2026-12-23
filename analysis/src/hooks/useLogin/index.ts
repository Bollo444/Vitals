import { useSendAppEvent } from '@components/app-event';
import { GlobalContext } from '@contexts/global';
import { useLogger } from '@hooks/useLogger';
import { useNotification } from '@hooks/useNotification';
import { useLauncher, useSanitizeUrl } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { useContext, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const lenovoIdLocaleMap = new Map([
  ['da', 'da_DK'],
  ['de', 'de_DE'],
  ['en', 'en_US'],
  ['es', 'es_ES'],
  ['fi', 'fi_FI'],
  ['fr', 'fr_FR'],
  ['it', 'it_IT'],
  ['ja', 'ja_JP'],
  ['ko', 'ko_KR'],
  ['nb', 'de_DE'],
  ['nl', 'nl_NL'],
  ['pt-br', 'pt_BR'],
  ['ru', 'ru_RU'],
  ['sv', 'sv_SE'],
  ['zh-hans', 'zh_CN'],
  ['zh-hant', 'zh_HANT'],
]);

export interface BrowserLoginApi {
  handleLogin: HandleLogin;
  handleLogout: HandleLogout;
  handleReceiveLoginCode: HandleReceiveLoginCode;
  handleReceiveLoginToken: HandleReceiveLoginToken;
  handleSilentlyLogin: HandleSilentlyLogin;
  mount: () => void;
}

export interface BrowserLoginRuntime {
  clearCookieByUrl: (urls: string[], strict?: boolean) => void;
  hyp: Record<string, unknown>;
  launchUri: (uri: string) => unknown;
  locale: string;
  notifyErrorMessage: (error: number) => void;
  os: { country: string; locale: string };
  sanitizeUrl: (url: string) => string;
  sendSigninMetrics: (taskResult: string, appFeature?: string) => void;
  stateChanged: (state: Partial<LoginState>) => void;
  trace: (message: string) => void;
}

export interface CookieManager {
  deleteCookiesByUrl?: (url: string, strict: boolean) => Promise<void>;
}

export type HandleLogin = (
  callback?: () => null | void,
  appFeature?: string,
  silent?: boolean
) => Promise<void>;

export type HandleLogout = (appFeature: string) => Promise<void>;

export type HandleReceiveLoginCode = (tokenCode: string) => Promise<void>;

export type HandleReceiveLoginToken = (tokenCode: string) => Promise<void>;

export type HandleSilentlyLogin = () => Promise<void>;

export interface LoginState {
  accessToken: string;
  firstName: string;
  isLoggedIn: boolean;
  lastName: string;
  state: string;
  trigger: string;
  userGuid: string;
  userName: string;
}

export type MountLogin = (props: {
  clearCookieByUrl: (urls: string[], strict?: boolean) => void;
  notifyErrorMessage: (error: number) => void;
  stateChanged: (state: Partial<LoginState>) => void;
}) => {
  handleLogin: HandleLogin;
  handleLogout: HandleLogout;
  handleReceiveLoginCode: HandleReceiveLoginCode;
  handleReceiveLoginToken: HandleReceiveLoginToken;
  handleSilentlyLogin: HandleSilentlyLogin;
};

export const useLidCommonRoutine = () => {
  const sendAppEvent = useSendAppEvent();
  const sendSigninMetrics = useMemoizedFn(
    (taskResult: string, appFeature = '') => {
      sendAppEvent({
        payload: {
          c: 0,
          d: 0,
          n: 'LID.SignIn',
          p: JSON.stringify({
            AccountState: 'NA',
            FeatureRequested: appFeature ?? 'SignIn',
            StarterStatus: 'NA',
          }),
          r: taskResult,
        },
        type: 'task-action',
      });
    }
  );

  const sendSignoutMetrics = useMemoizedFn((success: boolean) => {
    sendAppEvent({
      payload: {
        c: 1,
        d: 0,
        n: 'LID.SignOut',
        r: success ? 'success' : 'failure',
      },
      type: 'task-action',
    });
  });

  return {
    sendSigninMetrics,
    sendSignoutMetrics,
  };
};

export const useBrowserLogin: MountLogin = ({
  clearCookieByUrl,
  notifyErrorMessage,
  stateChanged,
}) => {
  const { hyp, info } = useContext(GlobalContext);
  const { trace } = useLogger();
  const sanitizeUrl = useSanitizeUrl();
  const { launchUri } = useLauncher();
  const { sendSigninMetrics } = useLidCommonRoutine();
  const loginApiRef = useRef<null | Promise<BrowserLoginApi>>(null);
  if (loginApiRef.current == null) {
    const runtime = {
      current: {
        clearCookieByUrl,
        hyp,
        launchUri,
        locale: lenovoIdLocaleMap.get(info.os.locale) || 'en_US',
        notifyErrorMessage,
        os: info.os,
        sanitizeUrl,
        sendSigninMetrics,
        stateChanged,
        trace,
      },
    };
    loginApiRef.current = hyp['LenovoIdLoginWithLid2']
      ? import('./create-browser-login-v2').then(({ createBrowserLoginV2 }) =>
          createBrowserLoginV2(runtime)
        )
      : import('./create-browser-login-v1').then(({ createBrowserLoginV1 }) =>
          createBrowserLoginV1(runtime)
        );
  }
  const loginApi = loginApiRef.current;

  useMount(() => {
    loginApi
      ?.then((api) => api.mount())
      .catch((error: unknown) => {
        trace(`[LID] load login failed: ${error}`);
      });
  });

  return {
    handleLogin: async (callback, appFeature, silent) =>
      (await loginApi)?.handleLogin(callback, appFeature, silent),
    handleLogout: async (appFeature) =>
      (await loginApi)?.handleLogout(appFeature),
    handleReceiveLoginCode: async (tokenCode) =>
      (await loginApi)?.handleReceiveLoginCode(tokenCode),
    handleReceiveLoginToken: async (tokenCode) =>
      (await loginApi)?.handleReceiveLoginToken(tokenCode),
    handleSilentlyLogin: async () => (await loginApi)?.handleSilentlyLogin(),
  };
};

export const useLogin = () => {
  const { t } = useTranslation();
  const notification = useNotification();
  const { hyp } = useContext(GlobalContext);
  const [lidState, setLidState] = useState<LoginState>({
    accessToken: '',
    firstName: '',
    isLoggedIn: false,
    lastName: '',
    state: '',
    trigger: '',
    userGuid: '',
    userName: '',
  });
  const clearCookieByUrl = useMemoizedFn((urls: string[], strict = true) => {
    const cookieManager =
      new window.Windows.Web.Http.Filters.HttpBaseProtocolFilter()
        .cookieManager as CookieManager;

    const deleteCookiesByUrl = cookieManager.deleteCookiesByUrl;
    if (deleteCookiesByUrl) {
      urls.forEach((url) => {
        deleteCookiesByUrl(url, strict);
      });
    }
  });

  const updateState = useMemoizedFn((newChange: Partial<LoginState>) => {
    setLidState({ ...lidState, ...newChange });

    if (newChange.state && ['login', 'logout'].includes(newChange.state)) {
      const nlsKeys: Record<string, string> = hyp['LenovoIdLoginWithBrowser2']
        ? {
            login: 'account.signInSuccessful',
            logout: 'account.signOutSuccessful',
          }
        : {
            login: 'account.loginSuccessful',
            logout: 'account.logoutSuccessful',
          };

      notification.notify({
        color: 'success',
        title: t(nlsKeys[newChange.state]),
        type: 'lenovoid',
      });
    }
  });

  const notifyErrorMessage = useMemoizedFn((error: number) => {
    let message;
    switch (error) {
      case -2147012889:
      case 2002:
        message = 'lenovoId.ssoErrorNetworkDisconnected';
        break;
      case -2146233088: // imc & addin are both missing
      case 102: // missing plugin
      case 512: // missing addin
      case 605: // plugin exist & addin missing, plugin don't actually works
      case 2004:
        message = 'lenovoId.ssoErrorAccountPluginNotExist';
        break;
      case 8:
        message = 'lenovoId.ssoErrorTimeStampIncorrect';
        break;
      case 1001:
        message = 'lenovoId.ssoErrorCommunicating';
        break;
      default:
        message = 'lenovoId.ssoErrorCommonEx';
        break;
    }
    notification.notify({
      color: 'error',
      title: t(message),
      type: '',
    });
  });

  const pluginState = useBrowserLogin({
    clearCookieByUrl,
    notifyErrorMessage,
    stateChanged: updateState,
  });

  const { sendSigninMetrics, sendSignoutMetrics } = useLidCommonRoutine();

  useUpdateEffect(() => {
    if (lidState.isLoggedIn) {
      sendSigninMetrics('success', lidState.trigger);
    } else {
      sendSignoutMetrics(true);

      const id = 'eservice-iframe';
      if (document.getElementById(id)) return;
      const iframe = document.createElement('iframe');
      iframe.src = `${import.meta.env.PUBLIC_PC_SUPPORT_API_ROOT}/api/v4/vantage/logout`;
      iframe.setAttribute(
        'sandbox',
        'allow-forms allow-popups allow-scripts allow-same-origin'
      );
      iframe.id = id;
      iframe.style.display = 'none';
      document.body.appendChild(iframe);

      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 5000);
    }
  }, [lidState.isLoggedIn]);

  return {
    ...lidState,
    ...pluginState,
  };
};
