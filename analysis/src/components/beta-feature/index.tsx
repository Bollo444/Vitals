import { withAppEventContext } from '@components/app-event/event-context';
import { LoginContext } from '@contexts/lenovo-id';
import { useDialog } from '@hooks/useDialog';
import LoginIcon from '@mui/icons-material/Login';
import { Stack, Typography } from '@vantage/ampersand-ui';
import { Button } from '@root/src/widgets';
import { useMemoizedFn } from 'ahooks';
import { noop } from 'es-toolkit/function';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

const Login4BetaFeatureImpl = () => {
  const { t } = useTranslation();
  const dialog = useDialog();
  const { handleLogin, isLoggedIn } = useContext(LoginContext);

  const login = useMemoizedFn(() => {
    handleLogin(noop, 'Utilities.BetaProgram');
  });

  if (isLoggedIn) {
    dialog.closeDialog();
  }

  return (
    <Stack sx={{ maxWidth: 366, p: 4 }}>
      <Stack
        sx={{
          alignItems: 'center',
          bgcolor: 'primary.light',
          borderRadius: '100%',
          justifyContent: 'center',
          mx: 'auto',
          p: 2,
        }}
      >
        <LoginIcon color="info" sx={{ fontSize: '48px' }} />
      </Stack>
      <Typography align="center" sx={{ my: 2 }} variant="mediumSubject">
        {t('betaProgram.login.title')}
      </Typography>
      <Typography align="center" sx={{ mb: 4 }} variant="regularBody">
        {t('betaProgram.login.desc')}
      </Typography>

      <Button
        id="login4BetaFeature-SigninButton"
        onClick={login}
        size="small"
        sx={{ mb: 2 }}
        transProps={{ i18nKey: 'account.signIn' }}
        variant="fill"
      >
        {t('account.signIn')}
      </Button>
      <Button
        color="secondary"
        id="login4BetaFeature-SkipButton"
        onClick={dialog.closeDialog}
        size="small"
        transProps={{ i18nKey: 'betaProgram.login.skipButton' }}
        variant="fill"
      >
        {t('betaProgram.login.skipButton')}
      </Button>
    </Stack>
  );
};

const Login4BetaFeature = withAppEventContext(Login4BetaFeatureImpl, {
  parent: 'UtilitiesPage',
});

export default Login4BetaFeature;
