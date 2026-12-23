import { ModalPriority } from '@components/overlay/dialog/use-dialog';
import { DialogContext } from '@contexts/dialog';
import { useContext } from 'react';

export type DialogComponent<P = undefined> = React.FunctionComponent<
  DialogProps<P>
>;

export interface DialogProps<P = undefined> {
  componentProps?: P;
  onClose: () => void;
  open: boolean;
}

export const useDialogs = () => {
  const dialog = useContext(DialogContext);

  const open = <P>(
    comp: DialogComponent<P>,
    options?: {
      componentProps?: P;
      dialogResult?: () => void;
      priority?: ModalPriority;
    }
  ): void => {
    dialog.openDialog(comp, {
      beforeClose: options?.dialogResult,
      childrenProps: options?.componentProps,
      isStandardDialog: true,
      priority: options?.priority,
    });
  };

  return {
    close: dialog.closeDialog,
    open,
  };
};
