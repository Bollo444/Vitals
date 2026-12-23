import { withAppEventContext } from '@components/app-event/event-context';
import { useDialog } from '@hooks/useDialog';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { Button } from '@root/src/widgets';
import { Trans, useTranslation } from 'react-i18next';

const ActivationImpl = () => {
  const { t } = useTranslation();
  const dialog = useDialog();

  return (
    <Stack
      sx={{
        maxWidth: 'sm',
        overflow: 'hidden',
        p: {
          sm: 4,
          xs: 3,
        },
      }}
    >
      <Grid container sx={{ alignItems: 'center' }} wrap="nowrap">
        <CheckCircleIcon
          color="success"
          sx={{
            mr: 1.5,
          }}
        />
        <Typography
          sx={{
            fontSize: 18,
            fontWeight: 600,
          }}
          variant="regularSubject"
        >
          {t('activation.activatedTitle')}
        </Typography>
      </Grid>

      <Grid
        sx={{
          mt: 2,
          overflowY: 'auto',
        }}
      >
        <Typography variant="regularBody">
          <Trans i18nKey="activation.activatedDescription.smartMeeting">
            <strong />
          </Trans>
        </Typography>
      </Grid>

      <Grid container sx={{ justifyContent: 'flex-end', mt: 4 }}>
        <Button
          id="activation-ExperienceButton"
          onClick={dialog.closeDialog}
          size="small"
          transProps={{ i18nKey: 'activation.tryNow' }}
          variant="fill"
        >
          {t('activation.tryNow')}
        </Button>
      </Grid>
    </Stack>
  );
};

const Activation = withAppEventContext(ActivationImpl, {
  parent: 'Page.Dashboard.Activation',
});

export default Activation;
