import { withAppEventContext } from '@components/app-event/event-context';
import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { useDialog } from '@hooks/useDialog';
import CloseIcon from '@mui/icons-material/Close';
import { Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { Button, IconButton } from '@widgets/index';
import { useMemoizedFn } from 'ahooks';
import { useTranslation } from 'react-i18next';

interface BetaExitConfirmProps {
  onConfirm: () => void;
}

const BetaExitConfirmImpl = ({ onConfirm }: BetaExitConfirmProps) => {
  const dialog = useDialog();
  const { t } = useTranslation();
  useItemLoadStatus('d', 'BetaFeatureExit');

  const cancel = useMemoizedFn(() => {
    dialog.closeDialog();
  });

  const confirm = useMemoizedFn(() => {
    onConfirm();
  });

  return (
    <Stack
      sx={{
        boxSizing: 'border-box',
        overflow: 'auto',
        overflowX: 'hidden',
        width: 'min(600px, calc(100vw - 64px))',
      }}
    >
      <Grid
        container
        sx={{ alignItems: 'center', flexShrink: 0, p: { sm: 2, xs: 1.5 } }}
      >
        <Grid size={{ xs: 10 }}>
          <Typography sx={{ fontWeight: 600 }} variant="mediumSubject">
            {t('betaProgram.exit.title')}
          </Typography>
        </Grid>
        <Grid
          container
          size={{ xs: 2 }}
          sx={{ alignItems: 'center', justifyContent: 'flex-end' }}
        >
          <IconButton
            id="betaProgramExitClose-Button"
            onClick={cancel}
            tooltipProps={{ describeChild: false, titleKey: 'close' }}
          >
            <CloseIcon />
          </IconButton>
        </Grid>
      </Grid>

      <Stack spacing={2.5} sx={{ p: 3, pt: 1 }}>
        <Typography sx={{ color: 'text.secondary' }} variant="regularSubject">
          {t('betaProgram.exit.description')}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          sx={{ flexShrink: 0, justifyContent: 'flex-end' }}
        >
          <Button
            id="betaProgramExitYES-button"
            onClick={confirm}
            transProps={{ i18nKey: 'yes' }}
            variant="outline"
          />
          <Button
            id="betaProgramExitNO-button"
            onClick={cancel}
            transProps={{ i18nKey: 'no' }}
            variant="fill"
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

const BetaExitConfirm = withAppEventContext(BetaExitConfirmImpl, {
  parent: 'UtilitiesPage',
});

export default BetaExitConfirm;
