import {
  autoPlacement,
  autoUpdate,
  offset,
  shift,
  useFloating,
  useTransitionStyles,
} from '@floating-ui/react';
import { useLayoutEffect, useMemo, useRef } from 'react';

export const useFloater = ({
  placement,
  show,
}: {
  placement: Placement;
  show: boolean;
}) => {
  const target = useRef<HTMLElement | null>(null);
  const { refs, floatingStyles, context } = useFloating({
    middleware: [
      offset(10),
      autoPlacement({
        allowedPlacements: [
          'top',
          'top-start',
          'top-end',
          'right',
          'right-start',
          'right-end',
          'bottom-start',
          'bottom-end',
          'bottom',
          'left-start',
          'left-end',
          'left',
        ],
      }),
      shift({
        crossAxis: true,
      }),
    ],
    open: show,
    whileElementsMounted: autoUpdate,
  });
  const { styles: transitionStyles } = useTransitionStyles(context);

  const floatStyle = useMemo(() => {
    if (placement === 'center')
      return {
        ...floatingStyles,
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    return floatingStyles;
  }, [placement, floatingStyles]);

  useLayoutEffect(() => {
    let node = document.getElementById('floater');
    if (node) target.current = node;
  }, []);

  return {
    target,
    refs,
    floatStyle,
    transitionStyles,
  };
};
