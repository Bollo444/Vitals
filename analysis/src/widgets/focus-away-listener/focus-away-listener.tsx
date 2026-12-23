import { useForkRef } from '@vantage/ampersand-ui';
import { useEventCallback } from '@vantage/ampersand-ui/utils';
import React, {
  forwardRef,
  Ref,
  FunctionComponentElement,
  useRef,
} from 'react';

export const FocusAwayListener = forwardRef<
  Element,
  {
    children: FunctionComponentElement<{
      ref?: Ref<Element>;
      onFocus?: (event: React.FocusEvent) => void;
    }>;
    onFocusAway: (event: FocusEvent) => void;
  }
>(({ children, onFocusAway, ...otherProps }, ref) => {
  const nodeRef = useRef<Element>(null);
  const syntheticEventRef = React.useRef(false);

  const handleRef = useForkRef(children.ref, ref, nodeRef);

  const handleFocusAway = useEventCallback((event: FocusEvent) => {
    const insideReactTree = syntheticEventRef.current;
    syntheticEventRef.current = false;

    if (!nodeRef.current) {
      return;
    }

    let insideDOM = false;
    if (event.target !== null) {
      insideDOM = nodeRef.current.contains(event.target as Node);
    }

    if (!insideDOM && !insideReactTree) {
      onFocusAway(event);
    }
  });

  const createHandleSynthetic = () => (event: React.FocusEvent) => {
    syntheticEventRef.current = isDocFocusEventRegistered.current;

    const childRenOnFocus = children.props.onFocus;
    if (childRenOnFocus) {
      childRenOnFocus(event);
    }
  };

  const childrenProps: Pick<React.DOMAttributes<Element>, 'onFocus'> & {
    ref: React.Ref<Element>;
  } = {
    ...otherProps,
    ref: (ref) => {
      if (handleRef) {
        handleRef?.(ref);
      }
    },
    onFocus: createHandleSynthetic(),
  };

  const isDocFocusEventRegistered = useRef(false);

  React.useLayoutEffect(() => {
    document.addEventListener('focusin', handleFocusAway);
    isDocFocusEventRegistered.current = true;

    return () => {
      document.removeEventListener('focusin', handleFocusAway);
      isDocFocusEventRegistered.current = false;
    };
  }, [handleFocusAway]);

  return React.cloneElement(children, childrenProps);
});
