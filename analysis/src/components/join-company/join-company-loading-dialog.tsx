import { CircularProgress, Stack, Typography } from '@vantage/ampersand-ui';
import { useTranslation } from 'react-i18next';

import { JoinCompanyDialog } from './join-company-dialog';

export const JoinCompanyLoadingDialog = () => {
  const { t } = useTranslation();

  return (
    <JoinCompanyDialog>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <CircularProgress size={20} thickness={4} />
          <Typography id="joinCompany-loadingTitle" variant="h6">
            {t('joinCompany.loading.title')}
          </Typography>
        </Stack>
        <Typography
          color="text.secondary"
          id="joinCompany-loadingDescription"
          variant="body2"
        >
          {t('joinCompany.loading.description')}
        </Typography>
      </Stack>
    </JoinCompanyDialog>
  );
};
