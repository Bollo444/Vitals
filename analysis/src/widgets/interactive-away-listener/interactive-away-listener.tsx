import { FocusAwayListener } from '@widgets/focus-away-listener/focus-away-listener';
import { FrameClickAwayListener } from '@widgets/frame-click-away-listener/frame-click-away-listener';
import React, { FunctionComponentElement, Ref } from 'react';

export interface InteractiveAwayListenerProps {
  children: FunctionComponentElement<{
    ref?: Ref<Element>;
    onFocus?: (event: React.FocusEvent) => void;
  }>;
  onInteractiveAway: (event: MouseEvent | TouchEvent | FocusEvent) => void;
}

export const InteractiveAwayListener: React.FC<
  InteractiveAwayListenerProps
> = ({ children, onInteractiveAway }) => {
  return (
    <FrameClickAwayListener
      onClickAway={onInteractiveAway}
      mouseEvent="onPointerDown"
    >
      <FocusAwayListener onFocusAway={onInteractiveAway}>
        {children}
      </FocusAwayListener>
    </FrameClickAwayListener>
  );
};
