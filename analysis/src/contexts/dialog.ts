import {
  ModalOpenResult,
  ModalProps,
} from '@components/overlay/dialog/use-dialog';
import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

const dialog: {
  closeDialog: () => void;
  closeTutorial: () => void;
  openDialog: (
    component: React.FC<any>,
    options?: ModalProps
  ) => Promise<ModalOpenResult | void>;
  openTutorial: (
    _tutorial: TutorialProps,
    _options?: ModalProps
  ) => Promise<ModalOpenResult | void>;
  setImpl: (impl: {
    closeDialog: () => void;
    closeTutorial: () => void;
    openDialog: (
      component: React.FC<any>,
      options?: ModalProps
    ) => Promise<ModalOpenResult | void>;
    openTutorial: (
      _tutorial: TutorialProps,
      options?: ModalProps
    ) => Promise<ModalOpenResult | void>;
    showBackdrop: () => void;
  }) => void;
  showBackdrop: () => void;
} = {
  closeDialog: noop,
  closeTutorial: noop,
  openDialog: (_component, _options) => Promise.resolve(),
  openTutorial: (_tutorial, _options) => Promise.resolve(),
  setImpl: (impl) => {
    dialog.openDialog = impl.openDialog;
    dialog.closeDialog = impl.closeDialog;
    dialog.openTutorial = impl.openTutorial;
    dialog.closeTutorial = impl.closeTutorial;
    dialog.showBackdrop = impl.showBackdrop;
  },
  showBackdrop: noop,
};

export const DialogContext = createContext(dialog);
