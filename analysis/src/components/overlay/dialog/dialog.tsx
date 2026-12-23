import AppTutorial from '@components/app-tutorial/app-tutorial';
import { DialogComponent } from '@hooks/useDialogs';
import { useLogger } from '@hooks/useLogger';
import { Box, Dialog } from '@vantage/ampersand-ui';
import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { createElement, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { FallbackModal } from '../fallback-modal';
import { useDialogLayer } from './use-dialog';

interface Props {
  dialogDisableEnforceFocus: boolean;
  onVisibleChange: (v: boolean) => void;
  ready: EventEmitter<boolean>;
}

export const DialogLayer = (props: Props) => {
  const { error } = useLogger();
  const { modalConfig, onModalClose, tutorialConfig } = useDialogLayer(props);

  return (
    <Box sx={{ position: 'fixed', zIndex: 'modal' }}>
      <Box>
        {modalConfig.open &&
          (!modalConfig.isStandardDialog ? (
            <Dialog
              disableEnforceFocus={props.dialogDisableEnforceFocus}
              maxWidth={false}
              onClose={onModalClose}
              open={modalConfig.open}
              {...modalConfig.options?.dialogProps}
            >
              <Suspense fallback={<></>}>
                {modalConfig.children && (
                  <ErrorBoundary
                    fallback={<FallbackModal onClose={onModalClose} />}
                    onError={error}
                  >
                    <modalConfig.children
                      {...(modalConfig.options?.childrenProps as object)}
                    />
                  </ErrorBoundary>
                )}
              </Suspense>
            </Dialog>
          ) : (
            <Suspense fallback={<></>}>
              {modalConfig.children && (
                <ErrorBoundary
                  fallback={<FallbackModal onClose={onModalClose} />}
                  onError={error}
                >
                  {createElement(
                    modalConfig.children as DialogComponent<unknown>,
                    {
                      componentProps: modalConfig.options?.childrenProps,
                      onClose: onModalClose,
                      open: modalConfig.open,
                    }
                  )}
                </ErrorBoundary>
              )}
            </Suspense>
          ))}
      </Box>

      <Box component="aside">
        <Box id="spotlight"></Box>
        <Box id="floater"></Box>

        {tutorialConfig.open && (
          <Suspense fallback={<></>}>
            {tutorialConfig.children && tutorialConfig.options?.stepsConfig && (
              <ErrorBoundary
                fallback={<FallbackModal onClose={onModalClose} />}
                onError={error}
              >
                <AppTutorial stepsConfig={tutorialConfig.options.stepsConfig} />
              </ErrorBoundary>
            )}
          </Suspense>
        )}
      </Box>
    </Box>
  );
};
