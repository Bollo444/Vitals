import { withAppEventContext } from '@components/app-event/event-context';
import { DialogProps } from '@hooks/useDialogs';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
} from '@vantage/ampersand-ui';
import { Button, DialogHeader, ExternalLink } from '@widgets/index';
import { Trans, useTranslation } from 'react-i18next';

import { usePrivacy } from './use-privacy';

const PrivacyImpl: React.FC<DialogProps> = ({ onClose, open }: DialogProps) => {
  const { t } = useTranslation();
  usePrivacy();

  return (
    <Dialog
      aria-describedby="privacy-desc"
      aria-labelledby="privacy-title"
      maxWidth="sm"
      open={open}
      sx={{
        py: 1,
      }}
    >
      <DialogHeader
        idPrefix="privacy"
        onClose={onClose}
        title={t('privacy.title')}
      />
      <DialogContent
        dividers={true}
        sx={{
          p: {
            sm: 4,
            xs: 2,
          },
        }}
      >
        <DialogContentText id="privacy-desc" variant="regularBody">
          <Trans i18nKey="privacy.desc">
            <ExternalLink
              color="info"
              href="https://www.lenovo.com/privacy/"
              iconSize={18}
              id="privacy-Link"
              underline="always"
            />
          </Trans>
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: 'flex-end',
          px: 4,
          py: { sm: 3, xs: 1 },
        }}
      >
        <Button
          id="privacy-confirmButton"
          onClick={onClose}
          size="small"
          transProps={{ i18nKey: 'privacy.confirm' }}
          variant="fill"
        ></Button>
      </DialogActions>
    </Dialog>
  );
};

export const Privacy = withAppEventContext(PrivacyImpl, {
  parent: 'PrivacyDialog',
});
