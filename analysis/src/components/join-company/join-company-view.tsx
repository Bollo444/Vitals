import InfoIcon from '@mui/icons-material/Info';
import {
  Card,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@vantage/ampersand-ui';
import { Breadcrumbs } from '@widgets/breadcrumbs/breadcrumbs';
import { Button, InternalLink } from '@widgets/index';
import { useTranslation } from 'react-i18next';

import { JoinCompanyJoinedAlert } from './join-company-joined-alert';
import { JoinCompanyTimeoutAlert } from './join-company-timeout-alert';
import { useJoinCompany } from './use-join-company';

export const JoinCompany = () => {
  const { t } = useTranslation();
  const {
    displayTextArea,
    handleJoin,
    joinCancelHandle,
    JoinCompanyHandle,
    joined,
    joinRequestLoadingStatus,
    pageLoadingStatus,
    retryJoinCompanyStatus,
    serverTimeOut,
    setVerificationCode,
    setVerificationCodeError,
    verificationCode,
    verificationCodeError,
  } = useJoinCompany();

  const isReady = !pageLoadingStatus && !serverTimeOut;
  const showJoinButton = isReady && !joined && !displayTextArea;
  const showJoinedAlert = isReady && joined;
  const showLoadingIndicator = pageLoadingStatus;
  const showServerTimeout = serverTimeOut;
  const showVerificationForm = isReady && displayTextArea;

  const statusAction = showJoinButton ? (
    <Button
      id="joinCompany-startButton"
      onClick={handleJoin}
      sx={{
        alignSelf: { sm: 'flex-start', xs: 'stretch' },
        flexShrink: 0,
      }}
      transProps={{ i18nKey: 'joinCompany.button' }}
      variant="fill"
    >
      {t('joinCompany.button')}
    </Button>
  ) : showJoinedAlert ? (
    <JoinCompanyJoinedAlert />
  ) : null;

  const loadingIndicator = showLoadingIndicator ? (
    <Stack sx={{ alignItems: 'center', py: 4 }}>
      <CircularProgress size={20} thickness={4} />
    </Stack>
  ) : null;

  const serverTimeoutAlert = showServerTimeout ? (
    <JoinCompanyTimeoutAlert onRetry={retryJoinCompanyStatus} />
  ) : null;

  return (
    <Stack
      component="section"
      spacing={2}
      sx={{
        mx: 'auto',
        width: '100%',
      }}
    >
      <Breadcrumbs sx={{ p: 2 }}>
        <InternalLink
          id="joinCompany-UtilitiesBreadcrumb"
          sx={(theme) => ({
            color: theme.vars.palette.primary.main,
            fontWeight: 'normal',
          })}
          to="/utilities"
          variant="h6"
        >
          {t('menu.utilities')}
        </InternalLink>
        <Typography variant="h6">{t('menu.joinCompany')}</Typography>
      </Breadcrumbs>

      <Card sx={{ mt: { md: 13, xs: 3 }, p: 4 }}>
        <Stack spacing={3}>
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={{ sm: 3, xs: 2 }}
            sx={{ alignItems: { sm: 'flex-start', xs: 'stretch' } }}
          >
            <Stack spacing={1} sx={{ flexGrow: 1 }}>
              <Typography component="h1" variant="h6">
                {t('joinCompany.title')}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {t('joinCompany.description')}
              </Typography>
            </Stack>
            {statusAction}
          </Stack>
          {isReady && (
            <>
              <Stack
                direction="row"
                spacing={2}
                sx={(theme) => ({
                  alignItems: 'center',
                  backgroundColor: theme.vars.palette.action.hover,
                  borderLeft: `4px solid ${theme.vars.palette.primary.main}`,
                  borderRadius: 1,
                  minHeight: 60,
                  px: 3,
                  py: 2,
                })}
              >
                <InfoIcon color="primary" fontSize="medium" />
                <Typography variant="body2">
                  {t('joinCompany.notice')}
                </Typography>
              </Stack>
              {showVerificationForm && (
                <>
                  <Stack spacing={2} sx={{ mt: 3 }}>
                    <Typography component="h1" variant="subtitle2">
                      {t('joinCompany.verificationCodeTitle')}
                    </Typography>
                    <TextField
                      error={verificationCodeError}
                      helperText={
                        verificationCodeError && (
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: 'center', ml: 0 }}
                          >
                            <span>
                              {t('joinCompany.verificationCodeError')}
                            </span>
                          </Stack>
                        )
                      }
                      id="joinCompany-verificationCode"
                      onChange={(event) => {
                        setVerificationCode(event.target.value);
                        setVerificationCodeError(false);
                      }}
                      placeholder={t('joinCompany.verificationCodePlaceholder')}
                      size="small"
                      sx={() => ({
                        '& .AmpFormHelperText-root': {
                          margin: 0,
                          mt: 0.5,
                        },
                        maxWidth: 320,
                      })}
                      value={verificationCode}
                    />
                  </Stack>
                  {verificationCode && (
                    <Stack direction="row" sx={{ mt: 3 }}>
                      <Button
                        disabled={joinRequestLoadingStatus}
                        id="joinCompany-CancelButton"
                        onClick={joinCancelHandle}
                        size="small"
                        transProps={{ i18nKey: 'joinCompany.cancelButton' }}
                        variant="ghost"
                      >
                        {t('joinCompany.cancelButton')}
                      </Button>
                      <Button
                        id="joinCompany-JoinButton"
                        loading={joinRequestLoadingStatus}
                        onClick={JoinCompanyHandle}
                        size="small"
                        sx={{ ml: 3 }}
                        transProps={{ i18nKey: 'joinCompany.JoinButton' }}
                        variant="fill"
                      >
                        {t('joinCompany.joinButton')}
                      </Button>
                    </Stack>
                  )}
                </>
              )}
            </>
          )}
          {loadingIndicator}
          {serverTimeoutAlert}
        </Stack>
      </Card>
    </Stack>
  );
};
