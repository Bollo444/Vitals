import { ContextMenu } from '@components/context-menu';
import { ContextMenuButton } from '@components/context-menu-button';
import { GlobalContext } from '@contexts/global';
import CloseIcon from '@mui/icons-material/Close';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { ExternalLink } from '@root/src/widgets';
import { Collapse, Grid, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { Alert } from '@widgets/alert/alert';
import { IconButton } from '@widgets/index';
import { useContext } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useGlobalOfflineReminder } from './use-global-offline-reminder';

const GlobalOfflineReminderImp: React.FC = () => {
  const { contextMenuItems, onClose, show } = useGlobalOfflineReminder();
  const { t } = useTranslation();
  const upperMd = useMinQuery('md');

  return (
    <Collapse in={show}>
      <Alert
        action={
          upperMd ? (
            <Grid
              container
              spacing={1}
              sx={{ alignItems: 'center' }}
              wrap="nowrap"
            >
              <ExternalLink
                color="info"
                href="ms-settings:network-status"
                iconSize={18}
                id="openWindowsNetwork-Button"
                variant="regularBody"
              >
                {t('globalOffline.windowsNetwork')}
              </ExternalLink>
              <IconButton
                id="globalOfflineClose-Button"
                onClick={onClose}
                sx={{ color: 'secondary.contrastText' }}
                tooltipProps={{
                  titleKey: 'close',
                }}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          ) : (
            contextMenuItems.length > 0 && (
              <ContextMenuButton
                ContextMenu={ContextMenu}
                ContextMenuProps={{
                  menus: contextMenuItems,
                }}
                id="globalOffline-contextMenuButton"
              />
            )
          )
        }
        iconMapping={{
          warning: <WifiOffIcon color="warning"></WifiOffIcon>,
        }}
        severity="warning"
        slotProps={{
          action: {
            sx: {
              marginRight: 'unset',
              paddingTop: 'unset',
            },
          },
          message: {
            sx: {
              padding: 'unset',
            },
          },
        }}
        sx={{
          alignItems: 'center',
          backgroundColor: 'warning.light',
          borderLeft: 0,
          position: 'relative',
          px: 3,
          py: 1,
          zIndex: 'reminder',
        }}
      >
        <Typography
          sx={{
            color: 'text.primary',
          }}
          variant="regularBody"
        >
          <Trans
            components={{ bold: <strong /> }}
            i18nKey="globalOffline.reminder"
          ></Trans>
        </Typography>
      </Alert>
    </Collapse>
  );
};

export const GlobalOfflineReminder = () => {
  const { hyp } = useContext(GlobalContext);
  const enabled = Boolean(hyp['GlobalOfflineReminder']);

  return enabled ? <GlobalOfflineReminderImp /> : null;
};
