import { useDialog } from '@hooks/useDialog';
import WarningIcon from '@mui/icons-material/Warning';
import { Stack, Typography } from '@vantage/ampersand-ui';
import { Button } from '@widgets/index';
import { useTranslation } from 'react-i18next';

import { JoinCompanyDialog } from './join-company-dialog';

interface JoinCompanyFailDialogProps {
  onRetry: () => void;
}

export const JoinCompanyFailDialog = ({
  onRetry,
}: JoinCompanyFailDialogProps) => {
  const dialog = useDialog();
  const { t } = useTranslation();

  return (
    <JoinCompanyDialog
      actions={
        <>
          <Button
            id="joinCompany-FailCloseButton"
            onClick={dialog.closeDialog}
            size="small"
            transProps={{ i18nKey: 'close' }}
            variant="outline"
          >
            {t('close')}
          </Button>
          <Button
            id="joinCompany-FailRetryButton"
            onClick={() => {
              dialog.closeDialog();
              onRetry();
            }}
            size="small"
            transProps={{ i18nKey: 'retry' }}
            variant="fill"
          >
            {t('retry')}
          </Button>
        </>
      }
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <WarningIcon color="warning" />
          <Typography id="joinCompany-failTitle" variant="h6">
            {t('joinCompany.fail.title')}
          </Typography>
        </Stack>
        <Typography
          color="text.secondary"
          id="joinCompany-failDescription"
          variant="body2"
        >
          {t('joinCompany.fail.description')}
        </Typography>
      </Stack>
    </JoinCompanyDialog>
  );
};
