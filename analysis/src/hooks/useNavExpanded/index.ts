import { MenuInfo } from '@components/navigation/navigation-config';
import { NavigationMode } from '@contexts/navigation';
import { useEventEmitter } from 'ahooks';
import { useRef, useState } from 'react';

export const useNavExpanded = () => {
  const eventEmitter = useEventEmitter<{
    reason: 'dialog' | 'reset' | 'user';
    value: boolean;
  }>();
  const expanded = useRef(window.innerWidth >= 1920);
  const [secondaryMenu, setSecondaryMenu] = useState<MenuInfo | null>(null);

  const navigationRef = useRef([]);
  const mode = useRef<NavigationMode>('normal');
  const expandButtonRef = useRef(null);

  return {
    eventEmitter,
    expandButtonRef,
    expanded: expanded,
    mode,
    navigationRef,
    secondaryMenu,
    setSecondaryMenu,
  };
};
