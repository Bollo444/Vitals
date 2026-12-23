import CloseIcon from '@mui/icons-material/Close';
import {
  CardActions,
  Grid,
  Stack,
  SvgIcon,
  Typography,
} from '@vantage/ampersand-ui';
import { Button, IconButton } from '@widgets/index';
import { Alert } from '@widgets/index';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { withAppEventContext } from '../app-event/event-context';
import { Tutorial } from './tutorial/tutorial';
import { type StepProps } from './tutorial/use-tutorial';
import { useAppTutorial } from './use-app-tutorial';

const TutorialCard: React.FC<{
  backText?: string;
  current: number;
  description: string;
  done?: TutorialCustomDoneProps;
  image?: string;
  metrics: TutorialMetrics;
  newTag?: boolean;
  nextText?: string;
  onBack?: () => void;
  onClose: () => void;
  onNext?: () => void;
  startIcon: typeof SvgIcon;
  stepsQuantity: number;
  title: string;
  warning?: string;
}> = ({
  backText,
  current,
  description,
  done,
  image,
  metrics,
  newTag,
  nextText,
  onBack,
  onClose,
  onNext,
  startIcon: StartIcon,
  stepsQuantity,
  title,
  warning,
}) => {
  const { t } = useTranslation();

  const stepGrid = (
    <Grid sx={{ width: 'auto' }}>
      {Boolean(current && stepsQuantity) && (
        <Typography
          component="p"
          sx={(theme) => ({
            color: theme.vars.palette.textIcon.secondary,
            fontWeight: 400,
            textAlign: 'center',
          })}
          variant="subtitle1"
        >
          {t('numberOfSteps', {
            current: current,
            total: stepsQuantity,
          })}
        </Typography>
      )}
    </Grid>
  );

  const backButton = onBack && (
    <Button
      color="secondary"
      id={`${title}-BackButton`}
      metricsProps={{ v: metrics }}
      onClick={onBack}
      size="small"
      sx={{ fontWeight: 700 }}
      transProps={{
        i18nKey: backText ?? (current === 1 ? 'skip' : 'back'),
      }}
      variant="ghost"
    ></Button>
  );

  const nextButton = done ? (
    <Button
      id={done.id}
      metricsProps={{ v: metrics }}
      onClick={() => {
        onClose();
        done.action();
      }}
      size="small"
      sx={{ fontWeight: 700 }}
      transProps={{ i18nKey: done.text }}
      variant="fill"
    ></Button>
  ) : (
    onNext && (
      <Button
        id={`${title}-nextButton`}
        metricsProps={{ v: metrics }}
        onClick={onNext}
        size="small"
        sx={{ fontWeight: 700 }}
        transProps={{
          i18nKey: nextText ?? (current === stepsQuantity ? 'done' : 'next'),
        }}
        variant="fill"
      ></Button>
    )
  );
  return (
    <Stack
      direction="row"
      sx={{
        '@media (forced-colors: active)': {
          outline: '1px solid',
        },
        backgroundColor: 'surfaces.container',
        borderRadius: 4,
        boxShadow:
          '0px 4px 48px 0px rgba(0, 0, 0, 0.12),0px 8px 24px 0px rgba(0, 0, 0, 0.05)',
        maxHeight: '80vh',
        maxWidth: '80vw',
        overflow: 'hidden',
        paddingBottom: 0,
        paddingTop: '16px',
        position: 'relative',
        px: 3,
        width: 450,
      }}
    >
      <IconButton
        id={`tutorial${title}Close-Button`}
        metricsProps={{ v: metrics }}
        onClick={onClose}
        size="small"
        sx={(theme) => ({
          color: theme.vars.palette.secondary.main,
          position: 'absolute',
          right: 16,
          top: 16,
        })}
        tooltipProps={{
          titleKey: 'close',
        }}
      >
        <CloseIcon />
      </IconButton>
      <Grid
        container
        sx={{
          flex: 1,
          flexDirection: { sm: 'row', xs: 'column' },
          flexWrap: 'nowrap',
          m: 1,
          minHeight: 0,
          minWidth: 0,
        }}
      >
        {image && (
          <Grid sx={{ mr: 3, width: 192 }}>
            <img
              alt="Tutorial illustration"
              aria-hidden={true}
              className="w-full"
              src={image}
            ></img>
          </Grid>
        )}
        <Stack
          sx={{
            flex: 1,
            minHeight: 0,
            minWidth: 0,
          }}
        >
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              flexShrink: 0,
              gap: 1,
              mb: 1,
              pr: 3,
            }}
          >
            {StartIcon && <StartIcon />}
            <Typography
              sx={(theme) => ({
                color: theme.vars.palette.textIcon.primary,
              })}
              variant="h5"
            >
              {t(title)}
            </Typography>
            {newTag && (
              <Typography
                sx={{
                  '@media (forced-colors: active)': {
                    color: 'Highlight',
                  },
                  color: 'error.main',
                }}
                variant="boldHelper"
              >
                {t('notificationCenter.new')}
              </Typography>
            )}
          </Stack>
          <Grid
            size={12}
            sx={{
              minHeight: 0,
              overflow: 'auto',
            }}
          >
            <Typography
              sx={(theme) => ({
                color: theme.vars.palette.textIcon.secondary,
              })}
              variant="regularSubject"
            >
              <Trans i18nKey={description}>
                <Typography component="span" variant="subtitle1" />
              </Trans>
            </Typography>

            {warning && (
              <Alert
                severity="warning"
                slotProps={{
                  icon: {
                    sx: {
                      mr: 2,
                    },
                  },
                  message: {
                    sx: {
                      lineHeight: 1.375,
                    },
                  },
                }}
                sx={{
                  alignItems: 'center',
                  mt: 2,
                  px: 3,
                  py: 1,
                  typography: 'mediumSubject',
                }}
              >
                {t('tutorial.machineFix.warning')}
              </Alert>
            )}
          </Grid>

          <Grid
            container
            size={12}
            sx={{
              alignItems: 'center',
              flexDirection: 'row',
              flexShrink: 0,
              justifyContent: 'space-between',
              mt: {
                sm: 5,
                xs: 2.5,
              },
            }}
          >
            {stepGrid}
            <Grid sx={{ width: 'auto' }}>
              <CardActions
                sx={{
                  '>:not(style)~:not(style)': {
                    ml: 1,
                  },
                  flexDirection: 'row',
                }}
              >
                {backButton}
                {nextButton}
              </CardActions>
            </Grid>
          </Grid>
        </Stack>
      </Grid>
    </Stack>
  );
};

const AppTutorial: React.FC<{
  stepsConfig: TutorialProps;
}> = ({ stepsConfig: outerStepsConfig }) => {
  const { close, metrics, nextStep, previousStep, stepsConfig, tutorialStep } =
    useAppTutorial({
      outerStepsConfig,
    });

  stepsConfig.forEach((step, index) => {
    step.component = (
      <TutorialCard
        current={index + 1}
        description={step.description}
        done={step.done}
        image={step.image}
        metrics={metrics}
        newTag={step.newTag}
        onBack={index === 0 ? undefined : previousStep}
        onClose={close}
        onNext={nextStep}
        startIcon={step.startIcon}
        stepsQuantity={stepsConfig.length}
        title={step.title}
        warning={step.warning}
      ></TutorialCard>
    );
  });

  return (
    <Tutorial
      currentStep={tutorialStep}
      onError={close}
      open={tutorialStep >= 0}
      steps={stepsConfig as StepProps[]}
    ></Tutorial>
  );
};

export default withAppEventContext(AppTutorial, {
  parent: 'AppTutorialPage',
});
