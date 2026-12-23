import { noop } from 'es-toolkit/function';
import { createContext } from 'react';
const asyncNoop = async (): Promise<void> => {};
export interface Login {
  accessToken: string;
  firstName: string;
  handleLogin: (
    closeLoginCallback: () => void,
    appFeature?: string,
    silent?: boolean
  ) => Promise<void>;
  handleLogout: (feature: string) => Promise<void>;
  handleReceiveLoginCode: (tokenCode: string) => void;
  handleReceiveLoginToken: (tokenCode: string) => void;
  handleSilentlyLogin: () => Promise<void>;
  isLoggedIn: boolean;
  lastName: string;
  state: string;
  userGuid: string;
  userName: string;
}

export const defaultLoginContext = {
  accessToken: '',
  firstName: '',
  handleLogin: asyncNoop,
  handleLogout: asyncNoop,
  handleReceiveLoginCode: noop,
  handleReceiveLoginToken: noop,
  handleSilentlyLogin: asyncNoop,
  isLoggedIn: false,
  lastName: '',
  state: '',
  userGuid: '',
  userName: '',
};

export const LoginContext = createContext<Login>(defaultLoginContext);
