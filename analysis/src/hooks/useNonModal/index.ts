import { NonModalContext } from '@contexts/non-modal';
import { useUnmount } from 'ahooks';
import { useContext, useState } from 'react';

export const useNonModal = (id: string) => {
  const nonModal = useContext(NonModalContext);
  const [derivedOpen, setDerivedOpen] = useState(false);

  const openNonModal = () => {
    if (
      nonModal.openNonModal(id, {
        onChange: (open) => setDerivedOpen(open),
      })
    ) {
      setDerivedOpen(true);
    }
  };

  const closeNonModal = () => {
    if (nonModal.closeNonModal(id)) {
      setDerivedOpen(false);
    }
  };

  useUnmount(() => {
    nonModal.closeNonModal(id);
  });

  return {
    closeNonModal,
    open: derivedOpen,
    openNonModal,
  };
};
