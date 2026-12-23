import { RouteInfo } from '@routes/config';
import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export interface Route {
  buildinComponents: Partial<Record<RouteID, React.ReactNode>>;
  ready: boolean;
  routes: Record<string, RouteInfo>;
  updateCaps: (routes: Partial<Record<RouteID, boolean>>) => void;
}

export const RouteContext = createContext<Route>({
  buildinComponents: {},
  ready: false,
  routes: {},
  updateCaps: noop,
});
