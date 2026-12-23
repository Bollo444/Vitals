import { useDialog } from '@hooks/useDialog';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Stack, Typography } from '@vantage/ampersand-ui';
import { Button } from '@widgets/index';
import { useTranslation } from 'react-i18next';

import { JoinCompanyDialog } from './join-company-dialog';

export const JoinCompanySuccessDialog = () => {
  const dialog = useDialog();
  const { t } = useTranslation();

  return (
    <JoinCompanyDialog
      actions={
        <Button
          id="joinCompany-SuccessConfirmButton"
          onClick={dialog.closeDialog}
          size="small"
          transProps={{ i18nKey: 'OK' }}
          variant="fill"
        >
          {t('OK')}
        </Button>
      }
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <CheckCircleIcon color="success" />
        <Typography id="joinCompany-successTitle" variant="h6">
          {t('joinCompany.success.title')}
        </Typography>
      </Stack>
    </JoinCompanyDialog>
  );
};
