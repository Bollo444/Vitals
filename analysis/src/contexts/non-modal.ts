import { createContext } from 'react';

const nonModal: {
  closeNonModal: (_id: string) => boolean;
  openNonModal: (
    _id: string,
    config: {
      onChange: (open: boolean) => void;
    }
  ) => boolean;
  setImpl: (impl: {
    closeNonModal: (typeof nonModal)['closeNonModal'];
    openNonModal: (typeof nonModal)['openNonModal'];
  }) => void;
} = {
  closeNonModal: () => false,
  openNonModal: () => false,
  setImpl: (impl) => {
    nonModal.openNonModal = impl.openNonModal;
    nonModal.closeNonModal = impl.closeNonModal;
  },
};

export const NonModalContext = createContext(nonModal);
