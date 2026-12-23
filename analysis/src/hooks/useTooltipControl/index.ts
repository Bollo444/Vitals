import { useEffect, useState } from 'react';

interface TooltipControlProps {
  disabled?: boolean;
}

export const useTooltipControl = (props: TooltipControlProps) => {
  const { disabled } = props;
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  return { handleClose, handleOpen, open, setOpen };
};
