import { AppEventContext, AppEventProps } from '@contexts/app-event';
import { forwardRef, PropsWithoutRef } from 'react';

export const withAppEventContext = <P,>(
  Component: React.FC<PropsWithoutRef<P>>,
  appEventProp: AppEventProps
) =>
  forwardRef<React.FC<P>, P>((props, ref) => {
    return (
      <AppEventContext.Provider value={appEventProp}>
        <Component {...props} ref={ref}></Component>
      </AppEventContext.Provider>
    );
  });
