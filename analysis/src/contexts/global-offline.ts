import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export const GlobalOfflineContext = createContext<{
  setShow: (show: boolean) => void;
  show: boolean;
}>({
  setShow: noop,
  show: false,
});
