import { useNonModal } from '@hooks/useNonModal';
import { useLatest } from 'ahooks';
import { debounce } from 'es-toolkit/function';
import { useRef } from 'react';

export const useContextMenuButton = (id: string) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    closeNonModal: closeContextMenu,
    open: contextMenuOpen,
    openNonModal: openContextMenu,
  } = useNonModal(id);

  const latestOpen = useLatest(contextMenuOpen);

  const toggleMenu = debounce(
    (
      _: MouseEvent | React.KeyboardEvent | React.MouseEvent | TouchEvent,
      inMenu = false
    ) => {
      if (latestOpen.current) {
        closeContextMenu();
      } else {
        openContextMenu();
      }
      if (inMenu) {
        buttonRef.current?.focus();
      }
    },
    200
  );

  return { buttonRef, open: contextMenuOpen, toggleMenu };
};
