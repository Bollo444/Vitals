import { DialogContext } from '@contexts/dialog';
import { useContext } from 'react';

export const useDialog = () => {
  const dialog = useContext(DialogContext);
  return dialog as Omit<typeof dialog, 'setImpl'>;
};
