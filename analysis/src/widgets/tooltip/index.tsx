import { Tooltip, TooltipProps, useForkRef } from '@vantage/ampersand-ui';
import { unstable_useControlled as useControlled } from '@mui/utils';
import { useEventListener } from 'ahooks';
import { cloneElement, forwardRef, Ref, useCallback } from 'react';

type WrappedTooltipProps = Omit<TooltipProps, 'children'> & {
  children: React.ReactElement;
};

export const WidgetTooltip = forwardRef<HTMLElement, WrappedTooltipProps>(
  function WidgetTooltip(
    { children, onClose, onOpen, open: openProp, ...rest },
    forwardedRef
  ) {
    const [open, setOpenState] = useControlled({
      controlled: openProp,
      default: false,
      name: 'WidgetTooltip',
      state: 'open',
    });

    const handleOpen = useCallback(
      (e: React.SyntheticEvent) => {
        setOpenState(true);
        onOpen?.(e);
      },
      [onOpen, setOpenState]
    );

    const handleClose = useCallback(
      (e: Event | React.SyntheticEvent) => {
        setOpenState(false);
        onClose?.(e);
      },
      [onClose, setOpenState]
    );

    useEventListener(
      ['resize', 'scroll'],
      (e) => {
        handleClose(e);
      },
      { capture: true, passive: true, target: window }
    );

    const mergedRef = useForkRef(
      (children as React.ReactElement & { ref?: Ref<unknown> }).ref,
      forwardedRef
    );

    return (
      <Tooltip {...rest} onClose={handleClose} onOpen={handleOpen} open={open}>
        {cloneElement(children, { ref: mergedRef })}
      </Tooltip>
    );
  }
);
