import {
  ClickAwayListener,
  ClickAwayListenerProps,
  useForkRef,
} from '@vantage/ampersand-ui';
import React, { cloneElement, Ref, useEffect, useRef } from 'react';
export const FrameClickAwayListener: React.FC<ClickAwayListenerProps> = (
  props
) => {
  const ref = useRef<HTMLElement>(null);
  const handleRef = useForkRef(
    (
      props.children as React.FunctionComponentElement<{
        ref?: Ref<HTMLElement>;
      }>
    ).ref,
    ref
  );

  const onBlur = () => {
    if (
      window.document.activeElement?.tagName === 'IFRAME' &&
      !(
        ref.current instanceof Element &&
        ref.current.contains(window.document.activeElement)
      )
    ) {
      const mouseEvent = new MouseEvent('click');
      props.onClickAway(mouseEvent);
    }
  };

  useEffect(() => {
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const child = props.children as React.FunctionComponentElement<{
    ref?: Ref<HTMLElement>;
  }>;

  return (
    <ClickAwayListener {...props}>
      {cloneElement(child, {
        ref: handleRef,
      })}
    </ClickAwayListener>
  );
};
