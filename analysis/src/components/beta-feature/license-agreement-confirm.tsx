import { withAppEventContext } from '@components/app-event/event-context';
import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { useDialog } from '@hooks/useDialog';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import { Box, Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { Button, IconButton, InternalLink } from '@widgets/index';
import { useMemoizedFn } from 'ahooks';
import { lazy, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

const LicenseAgreementContent = lazy(
  () => import('../about/license-agreement')
);

interface BetaLicenseAgreementConfirmProps {
  onAgree: () => void;
}

const BetaLicenseAgreementConfirmImpl = ({
  onAgree,
}: BetaLicenseAgreementConfirmProps) => {
  const { t } = useTranslation();
  const dialog = useDialog();
  const [showLicense, setShowLicense] = useState(false);
  useItemLoadStatus('d', 'BetaFeatureLicense');

  const openAgreement = useMemoizedFn(() => {
    setShowLicense(true);
  });

  const back = useMemoizedFn(() => {
    setShowLicense(false);
  });

  const close = useMemoizedFn(() => {
    dialog.closeDialog();
  });

  const agree = useMemoizedFn(() => {
    onAgree();
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
      }}
    >
      <Grid container sx={{ alignItems: 'center', flexShrink: 0, p: 2 }}>
        <Grid size={{ xs: 10 }}>
          {showLicense ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <IconButton
                id="betaProgramLicenseBack-Button"
                onClick={back}
                tooltipProps={{
                  title: t('about.back', {
                    pageName: t('betaProgram.license.title'),
                  }),
                }}
              >
                <KeyboardBackspaceIcon />
              </IconButton>
              <Typography variant="mediumSubject">
                {t('about.licenseAgreement')}
              </Typography>
            </Stack>
          ) : (
            <Typography sx={{ fontWeight: 600 }} variant="mediumSubject">
              {t('betaProgram.license.title')}
            </Typography>
          )}
        </Grid>
        <Grid
          container
          size={{ xs: 2 }}
          sx={{ alignItems: 'center', justifyContent: 'flex-end' }}
        >
          <IconButton
            id="betaProgramLicenseClose-Button"
            onClick={close}
            tooltipProps={{ describeChild: false, titleKey: 'close' }}
          >
            <CloseIcon />
          </IconButton>
        </Grid>
      </Grid>

      {showLicense ? (
        <Stack
          sx={{
            height: '100%',
            mb: 2,
            minHeight: 0,
            overflow: 'auto',
            px: 2,
            width: '100%',
          }}
        >
          <LicenseAgreementContent options={{ hash: 'VANTAGE_BETA' }} />
        </Stack>
      ) : (
        <Stack sx={{ p: 3, pt: 1 }}>
          <Box>
            <Trans
              i18nKey="betaProgram.license.description"
              values={{ scopeText: t('lena.warning.titlePrivacyLink') }}
            >
              <InternalLink
                color="info"
                id="betaProgramLicenseAgreement-Link"
                onClick={openAgreement}
                sx={{ alignSelf: 'flex-start' }}
                to=""
                underline="always"
              >
                {t('about.licenseAgreement')}
              </InternalLink>
            </Trans>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            sx={{ flexShrink: 0, justifyContent: 'flex-end', mt: 3 }}
          >
            <Button
              id="betaProgramLicenseAgree-Button"
              onClick={agree}
              transProps={{ i18nKey: 'betaProgram.license.agree' }}
              variant="fill"
            ></Button>
          </Stack>
        </Stack>
      )}
    </Box>
  );
};

const BetaLicenseAgreementConfirm = withAppEventContext(
  BetaLicenseAgreementConfirmImpl,
  {
    parent: 'UtilitiesPage',
  }
);

export default BetaLicenseAgreementConfirm;
