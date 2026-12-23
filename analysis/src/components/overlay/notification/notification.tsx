import {
  AlertTitle,
  Box,
  Snackbar as MuiSnackbar,
  Slide,
  SlideProps,
} from '@vantage/ampersand-ui';
import { Alert } from '@widgets/alert/alert';
import React from 'react';

import { useNotificationLayer } from './use-notification';

const AUTO_HIDE_TIME = 4000;
const SlideTranstion: React.FC<SlideProps> = (props) => {
  return <Slide {...props} direction="up" />;
};

export const NotificationLayer = () => {
  const {
    notification,
    notificationOpen,
    onNotificationClose,
    onTransitionExited,
  } = useNotificationLayer();

  return (
    <Box>
      {notification ? (
        <MuiSnackbar
          anchorOrigin={{ horizontal: 'center', vertical: 'bottom' }}
          autoHideDuration={AUTO_HIDE_TIME}
          disableWindowBlurListener
          key={notification.type}
          onClose={onNotificationClose}
          open={notificationOpen}
          slotProps={{
            transition: {
              onExited: onTransitionExited,
            },
          }}
          slots={{
            transition: SlideTranstion,
          }}
        >
          <Alert onClose={onNotificationClose} severity={notification.color}>
            <AlertTitle sx={{ mb: 0 }}>{notification.title}</AlertTitle>
          </Alert>
        </MuiSnackbar>
      ) : null}
    </Box>
  );
};
