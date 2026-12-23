import { MenuInfo } from '@components/navigation/navigation-config';
import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { noop } from 'es-toolkit/function';
import React, { createContext, MutableRefObject, RefObject } from 'react';

export interface Navigation {
  eventEmitter: EventEmitter<{
    reason: 'dialog' | 'reset' | 'user';
    value: boolean;
  }>;
  expandButtonRef: null | React.RefObject<HTMLDivElement>;
  expanded: MutableRefObject<boolean>;
  mode: MutableRefObject<NavigationMode>;
  navigationInfo: MenuInfo[];
  navigationRef: RefObject<RefObject<HTMLElement>[]>;
  resortMenus: (
    menus: MenuInfo[],
    opts: {
      hyp: Record<string, unknown>;
      info: SystemInfo;
      modernPreloadAvailable: boolean;
      partsAvailable: boolean;
    }
  ) => MenuInfo[];
  secondaryMenu: MenuInfo | null;
  setSecondaryMenu: (menu: MenuInfo | null) => void;
}

export type NavigationMode = 'normal' | 'sticky';

export const NavigationContext = createContext<Navigation>({
  eventEmitter: null as unknown as Navigation['eventEmitter'],
  expandButtonRef: null,
  expanded: { current: false },
  mode: { current: 'normal' },
  navigationInfo: [],
  navigationRef: { current: [] },
  resortMenus: () => [],
  secondaryMenu: null,
  setSecondaryMenu: noop,
});
