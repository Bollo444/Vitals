import { FallbackModal } from '@components/overlay/fallback-modal';
import { useLogger } from '@hooks/useLogger';
import { Popper as MuiPopper, Paper, PaperProps } from '@vantage/ampersand-ui';
import { noop } from 'es-toolkit/function';
import React, { forwardRef, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

export type PopupProps = React.ComponentPropsWithoutRef<typeof MuiPopper> & {
  onClose?: () => void;
};

const PopupImpl = (
  {
    children,
    onClose,
    placement = 'bottom',
    role = 'tooltip',
    ...popperProps
  }: PopupProps,
  ref: React.ForwardedRef<HTMLDivElement>
) => {
  const { error } = useLogger();
  const commonProps = {
    placement,
    role,
    ...popperProps,
  } as React.ComponentPropsWithoutRef<typeof MuiPopper>;

  return (
    <MuiPopper {...commonProps} ref={ref}>
      {(popperChildrenProps) => (
        <Suspense fallback={<></>}>
          <ErrorBoundary
            fallback={<FallbackModal onClose={onClose ?? noop} />}
            onError={error}
          >
            {typeof children === 'function'
              ? children(popperChildrenProps)
              : children}
          </ErrorBoundary>
        </Suspense>
      )}
    </MuiPopper>
  );
};

export const Popup = forwardRef(PopupImpl);

export const PopupBody = forwardRef<HTMLDivElement, PaperProps>(
  function PopupBody({ children, sx, ...other }, ref) {
    return (
      <Paper
        elevation={5}
        ref={ref}
        sx={[
          (theme) => ({
            ...theme.applyStyles('dark', {
              backgroundImage: 'unset',
            }),
            '@media (forced-colors: active)': {
              outline: '1px solid',
            },
          }),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {children}
      </Paper>
    );
  }
);
