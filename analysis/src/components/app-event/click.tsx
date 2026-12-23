import { AppEventContext } from '@contexts/app-event';
import { forwardRef, useContext } from 'react';
import { useSendAppEvent } from './use-send-app-event';

export interface Props {
  id: string;
  metricsProps?: {
    n?: string;
    parent?: string;
    v?: unknown;
    p?: string;
  };
}

const withClick =
  (eventName: AppEventType) =>
  <P,>(Component: React.FC<P>) =>
    forwardRef<React.FC<P>, P & Props>(({ metricsProps, id, ...rest }, ref) => {
      const sendAppEvent = useSendAppEvent();
      const telemetryContext = useContext(AppEventContext);
      return (
        // @ts-ignore
        <Component
          {...rest}
          ref={ref}
          id={id}
          onClick={(e: unknown) => {
            sendAppEvent({
              type: eventName,
              payload: {
                n: id,
                parent: telemetryContext.parent,
                ...metricsProps,
              },
            });
            // @ts-ignore
            return rest.onClick?.(e);
          }}
        />
      );
    });

export const withOnChangeClick = <P,>(Component: React.FC<P>) =>
  forwardRef<React.FC<P>, P & Props>(({ metricsProps, id, ...rest }, ref) => {
    const sendAppEvent = useSendAppEvent();
    const telemetryContext = useContext(AppEventContext);
    return (
      // @ts-ignore
      <Component
        {...rest}
        ref={ref}
        id={id}
        onChange={(e: React.SyntheticEvent, newVal: boolean) => {
          sendAppEvent({
            type: 'feature-click',
            payload: {
              n: id,
              parent: telemetryContext.parent,
              v: newVal,
              ...metricsProps,
            },
          });
          // @ts-ignore
          return rest.onChange?.(e, newVal);
        }}
      />
    );
  });

export const withFeatureClick = withClick('feature-click');
export const withContentClick = withClick('content-click');
