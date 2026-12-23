import { withAppEventContext } from '@components/app-event/event-context';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  AccordionDetails,
  AccordionSummary,
  Box,
  FormControl,
  FormControlLabel,
  Grid,
  RadioGroup,
  Stack,
  Typography,
} from '@vantage/ampersand-ui';
import { Alert } from '@widgets/alert/alert';
import { PageTitle } from '@widgets/title';
import { Accordion, ExternalLink, Radio, Switch } from '@widgets/index';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { usePreference } from './use-preference';

const PreferenceImp: React.FC = () => {
  const { t } = useTranslation();
  const {
    mode,
    notificationCenters,
    notifications,
    others,
    preferenceState,
    theme,
  } = usePreference();

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: { lg: 804 } }}>
      <PageTitle sx={{ mb: 2 }}>{t('preference.settings')}</PageTitle>

      <Stack
        spacing={2}
        sx={(theme) => ({
          '& > .AmpAccordion-root': {
            borderRadius: `${theme.shape.radius[400]}px`,
          },
          '& > .AmpAccordion-root + .AmpAccordion-root': {
            '@media (forced-colors: active)': {
              borderTop: '1px solid CanvasText',
            },
            borderTop: `1px solid ${theme.vars.palette.stroke.border}`,
          },
          mb: 5,
        })}
      >
        <Alert
          severity="info"
          sx={(theme) => ({
            backgroundColor: theme.vars.palette.background.paper,
          })}
        >
          {t('preference.desc')}
        </Alert>

        {theme.length > 0 && (
          <Accordion defaultExpanded id="theme-accordion">
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="mediumBody">{t('preference.theme')}</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, px: 3 }}>
              <FormControl
                sx={(theme) => ({
                  borderTop: `1px solid ${theme.vars.palette.action.disabled}`,
                  py: 2,
                  width: 1,
                })}
              >
                <RadioGroup defaultValue={mode}>
                  {theme.map((_, index) => (
                    <FormControlLabel
                      control={
                        <Radio
                          data-dd-action-name={t(theme[index][1], {
                            lng: 'en',
                          })}
                          id="preferenceTheme-Radio"
                          metricsProps={{ v: theme[index][0] }}
                          onChange={theme[index][3]}
                          size="small"
                        />
                      }
                      key={theme[index][1]}
                      label={t(theme[index][1])}
                      sx={{ py: 0.5 }}
                      value={theme[index][0]}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </AccordionDetails>
          </Accordion>
        )}

        {preferenceState.notifications.some((item) => item.available) && (
          <Accordion defaultExpanded id="notifications-accordion">
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="mediumBody">
                {t('preference.notifications')}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, px: 3 }}>
              {preferenceState.notifications.map((item, index) => {
                const title = t(notifications[index][1]);
                return (
                  item.available && (
                    <Grid
                      key={notifications[index][0]}
                      sx={(theme) => ({
                        alignItems: 'center',
                        borderTop: `1px solid ${theme.vars.palette.action.disabled}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        py: 2,
                      })}
                    >
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 'bold' }} variant="regularBody">
                          {title}
                        </Typography>
                        <Typography
                          sx={{ color: 'text.secondary' }}
                          variant="regularBody"
                        >
                          {notifications[index][2]}
                        </Typography>
                      </Stack>
                      <Switch
                        checked={item.status}
                        data-dd-action-name={t(notifications[index][1], {
                          lng: 'en',
                        })}
                        id={`${notifications[index][0]}-Switch`}
                        metricsProps={{ v: !item.status }}
                        onChange={notifications[index][3]}
                        slotProps={{
                          input: {
                            'aria-label': title,
                          },
                        }}
                      />
                    </Grid>
                  )
                );
              })}
            </AccordionDetails>
          </Accordion>
        )}

        {preferenceState.notificationCenters.some((item) => item.available) && (
          <Accordion defaultExpanded id="notificationCenter-accordion">
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="mediumBody">
                {t('notificationCenter.title')}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, px: 3 }}>
              {preferenceState.notificationCenters.map((item, index) => {
                const title = t(notificationCenters[index][1]);
                return (
                  item.available && (
                    <Grid
                      key={notificationCenters[index][0]}
                      sx={(theme) => ({
                        alignItems: 'center',
                        borderTop: `1px solid ${theme.vars.palette.action.disabled}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        py: 2,
                      })}
                    >
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 'bold' }} variant="regularBody">
                          {title}
                        </Typography>
                        <Typography
                          sx={{ color: 'text.secondary' }}
                          variant="regularBody"
                        >
                          {notificationCenters[index][2]}
                        </Typography>
                      </Stack>
                      <Switch
                        checked={item.status}
                        data-dd-action-name={t(notificationCenters[index][1], {
                          lng: 'en',
                        })}
                        id={`${notificationCenters[index][0]}-Switch`}
                        metricsProps={{ v: !item.status }}
                        onChange={notificationCenters[index][3]}
                        slotProps={{
                          input: {
                            'aria-label': title,
                          },
                        }}
                      />
                    </Grid>
                  )
                );
              })}
            </AccordionDetails>
          </Accordion>
        )}

        {preferenceState.others.some((item) => item.available) && (
          <Accordion defaultExpanded id="otherSettings-accordion">
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="mediumBody">{t('preference.others')}</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, px: 3 }}>
              {preferenceState.others.map((item, index) => {
                const title = t(others[index][1]);
                return (
                  item.available && (
                    <Grid
                      key={others[index][0]}
                      sx={(theme) => ({
                        alignItems: 'center',
                        borderTop: `1px solid ${theme.vars.palette.action.disabled}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        py: 2,
                      })}
                    >
                      <Stack spacing={0.5}>
                        <Typography sx={{ fontWeight: 'bold' }} variant="regularBody">
                          {title}
                        </Typography>

                        {others[index][0] === 'lenovoServiceBridge' ? (
                          <Typography
                            sx={{ color: 'text.secondary' }}
                            variant="regularBody"
                          >
                            <Trans i18nKey="preference.lsb.desc">
                              <ExternalLink
                                href="https://support.lenovo.com/solutions/lsb-terms-condition"
                                iconSize={18}
                                id="lenovoServiceBridge-Link"
                                sx={{
                                  color: 'info',
                                  whiteSpace: { sm: 'nowrap', xs: 'normal' },
                                }}
                                underline="always"
                              />
                            </Trans>
                          </Typography>
                        ) : (
                          <Typography
                            sx={{ color: 'text.secondary' }}
                            variant="regularBody"
                          >
                            {others[index][2]}
                          </Typography>
                        )}
                      </Stack>

                      <Switch
                        checked={item.status}
                        data-dd-action-name={t(others[index][1], { lng: 'en' })}
                        id={`${others[index][0]}-Switch`}
                        metricsProps={{ v: !item.status }}
                        onChange={others[index][3]}
                        slotProps={{
                          input: {
                            'aria-label': title,
                          },
                        }}
                      />
                    </Grid>
                  )
                );
              })}
            </AccordionDetails>
          </Accordion>
        )}

        <Typography sx={{ pt: 2 }} variant="regularSubject">
          <strong>{t('preference.note')}</strong>
          {t('preference.note.desc')}
        </Typography>
      </Stack>
    </Box>
  );
};

export const Preference = withAppEventContext(PreferenceImp, {
  parent: 'Preference',
});
