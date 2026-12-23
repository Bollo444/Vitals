import { NonModalContext } from '@contexts/non-modal';
import { useMount } from 'ahooks';
import { useContext, useRef } from 'react';

interface NonModalConfig {
  id: string;
  onChange: (open: boolean) => void;
}


export const useNonModalLayer = ({
  onVisibleChange,
}: {
  onVisibleChange: (v: boolean) => void;
}) => {
  const openedNonModals = useRef<NonModalConfig[]>([]);

  const { setImpl } = useContext(NonModalContext);

  const checkVisibleChange = () => {
    onVisibleChange(openedNonModals.current.length > 0);
  };

  const openNonModal = (
    id: string,
    { onChange }: { onChange: (open: boolean) => void }
  ): boolean => {
    if (!openedNonModals.current.some((t) => t.id === id)) {
      openedNonModals.current.push({ id, onChange });
      checkVisibleChange();
      return true;
    }

    return false;
  };
  const closeNonModal = (id: string): boolean => {
    const idx = openedNonModals.current.findIndex((item) => item.id === id);
    if (idx !== -1) {
      openedNonModals.current[idx].onChange(false);
      openedNonModals.current.splice(idx, 1);
      checkVisibleChange();
      return true;
    } else {
      return false;
    }
  };

  useMount(() => {
    setImpl({
      closeNonModal,
      openNonModal,
    });
  });
};
