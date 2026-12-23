import WarningIcon from '@mui/icons-material/Warning';
import { Alert, Stack, Typography } from '@vantage/ampersand-ui';
import { Button } from '@widgets/index';
import { useTranslation } from 'react-i18next';

interface JoinCompanyTimeoutAlertProps {
  onRetry: () => void;
}

export const JoinCompanyTimeoutAlert = ({
  onRetry,
}: JoinCompanyTimeoutAlertProps) => {
  const { t } = useTranslation();

  return (
    <Stack sx={{ py: 1 }}>
      <Alert
        icon={<WarningIcon />}
        severity="error"
        sx={(theme) => ({
          '& .AmpAlert-message': {
            width: '100%',
          },
          alignItems: 'flex-start',
          backgroundColor: theme.vars.palette.action.hover,
          borderLeft: `4px solid ${theme.vars.palette.error.main}`,
          borderRadius: 1,
          px: 2,
          py: 1,
        })}
        variant="simple"
      >
        <Stack spacing={1} sx={{ width: '100%' }}>
          <Typography variant="body2">
            {t('joinCompany.serverTimeOut')}
          </Typography>
          <Button
            id="joinCompany-RetryButton"
            onClick={onRetry}
            size="small"
            sx={{ alignSelf: 'flex-start' }}
            transProps={{ i18nKey: 'retry' }}
            variant="ghost"
          >
            {t('retry')}
          </Button>
        </Stack>
      </Alert>
    </Stack>
  );
};
