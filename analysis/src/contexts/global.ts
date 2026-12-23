import { SystemInfo } from '@vantage/core-bridge';
import { type Rum } from '@vantage/core-hooks';
import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

import { Meta } from '../module-federation';

export interface Global {
  hyp: Record<string, unknown>;
  info: SystemInfo;
  mf: {
    loadSlot: (module: string, slot: string) => Promise<unknown>;
    meta: Meta;
  };
  routeCapabilities: {
    caps: Partial<Record<RouteID, boolean>>;
    subApp: SubAppName;
  }[];
  rum: Rum;
  tags: Record<string, unknown>;
}

export const GlobalContext = createContext<Global>({
  hyp: {},
  info: {} as SystemInfo,
  mf: {
    loadSlot: async (_module: string, _slot: string) => {},
    meta: {} as Meta,
  },
  routeCapabilities: [],
  rum: {
    setGlobalContextProperty: noop,
  },
  tags: {},
});

export interface PreviousGlobal {
  hyp: Record<string, unknown> | undefined;
  info: SystemInfo | undefined;
  tags: Record<string, unknown> | undefined;
}

export const PreviousGlobalContext = createContext<PreviousGlobal>({
  hyp: undefined,
  info: undefined,
  tags: undefined,
});
