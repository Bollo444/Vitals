import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { Button } from '@widgets/index';
import { Popup, PopupBody } from '@widgets/popup';
import React from 'react';

import { useCheckUpdate } from './useCheckUpdate';

const SystemUpdate = React.lazy(() => import('../system-update/system-update'));

export const CheckUpdate: React.FC = () => {
  const {
    buttonRef,
    handleClose,
    hidden,
    onCheckUpdateClicked,
    systemUpdateDisabled,
    systemUpdateOpen,
  } = useCheckUpdate();

  return (
    !hidden && (
      <>
        <Button
          disabled={systemUpdateDisabled}
          id="check-for-update"
          onClick={onCheckUpdateClicked}
          ref={buttonRef}
          startIcon={<FileDownloadIcon />}
          transProps={{ i18nKey: 'systemUpdate.checkForUpdates' }}
          variant="fill"
        ></Button>

        <Popup
          anchorEl={
            {
              getBoundingClientRect: () => ({
                bottom: window.innerHeight * 0.95,
                height: 0,
                left: window.innerWidth * 0.95,
                right: window.innerWidth * 0.95,
                top: window.innerHeight * 0.95,
                width: 0,
              }),
            } as HTMLElement
          }
          onClose={handleClose}
          open={systemUpdateOpen}
          placement="top-end"
          popperOptions={{
            strategy: 'fixed',
          }}
          role="dialog"
          sx={(theme) => ({
            zIndex: theme.zIndex.modal,
          })}
        >
          <PopupBody
            sx={{
              zIndex: (theme) => theme.zIndex.modal,
            }}
          >
            <SystemUpdate onClose={handleClose}></SystemUpdate>
          </PopupBody>
        </Popup>
      </>
    )
  );
};
