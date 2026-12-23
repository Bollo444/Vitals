import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlineIcon from '@mui/icons-material/InfoOutlined';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import {
  AlertTitle,
  Box,
  Button,
  Grid,
  Stack,
  Typography,
} from '@vantage/ampersand-ui';
import {
  Alert,
  IconButton,
  InteractiveAwayListener,
  Switch,
} from '@widgets/index';
import { Popup, PopupBody } from '@widgets/popup';
import React, { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { DailyCheckInIcon } from '.';
import { GiftIcon } from './daily-check-in-icon';
import { useDailyCheckIn } from './use-daily-check-in';

interface DailyCheckInProps {
  anchor: RefObject<HTMLElement | null>;
  onClose: () => void;
  open: boolean;
}

const popperOptions = { strategy: 'fixed' } as const;

export const DailyCheckIn: React.FC<DailyCheckInProps> = ({
  anchor,
  onClose,
  open,
}: DailyCheckInProps) => {
  const { t } = useTranslation();
  const {
    alertProps,
    buttonProps,
    challengeDays,
    challengeSteps,
    checkInTips,
    closeButtonRef,
    displayCheckedDays,
    loading,
    onReminderChange,
    redeemExpiredDays,
    reminderEnabled,
    showCheckedResult,
    showEventEndedAlert,
    showReminderSwitch,
  } = useDailyCheckIn({ onClose, open });

  return (
    <InteractiveAwayListener onInteractiveAway={onClose}>
      <Popup
        anchorEl={anchor.current}
        disablePortal
        id="dailyCheckIn-Panel"
        open={open}
        placement="bottom-end"
        popperOptions={popperOptions}
      >
        <PopupBody
          elevation={3}
          sx={{
            borderRadius: 4,
            boxShadow:
              '0px 3px 24px 0px rgba(0, 0, 0, 0.12), 0px 4px 12px 0px rgba(0, 0, 0, 0.05)',
            maxHeight: '70vh',
            maxWidth: {
              xs: '100vw',
            },
            overflowX: 'hidden',
            overflowY: 'auto',
            width: 320,
          }}
        >
          <Stack spacing={2} sx={{ pb: 2, pt: 1.5, px: 2.5 }}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: 'center' }}
              >
                <DailyCheckInIcon sx={{
                  '@media (forced-colors: active)':{
                    color:'ButtonText'
                  },
                  color: 'textIcon.primary'
                }} />
                <Typography
                  sx={{
                    fontSize: 14,
                  }}
                  variant="mediumSubject"
                >
                  {t('checkIn.dailyTitle')}
                </Typography>
              </Stack>

              <IconButton
                action={closeButtonRef}
                color="secondary"
                id="dailyCheckIn-closeButton"
                onClick={onClose}
                size="small"
                tooltipProps={{
                  titleKey: 'close',
                }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>
            <Stack
              spacing={2}
              sx={(theme) => ({
                mt: `${theme.spacing(1)} !important`,
              })}
            >
              <Stack direction="row" spacing={0.5}>
                <Typography color="text.secondary" variant="regularBody">
                  {checkInTips.desc}
                </Typography>
                {checkInTips.time && (
                  <Typography variant="mediumBody">
                    {checkInTips.time}
                  </Typography>
                )}
              </Stack>
              <Button
                {...buttonProps}
                color="primary"
                fullWidth
                size="small"
                startIcon={
                  buttonProps.startIcon ? <buttonProps.startIcon /> : undefined
                }
                sx={{
                  whiteSpace: 'nowrap',
                }}
                variant="fill"
              />
            </Stack>
            {showCheckedResult && (
              <>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="mediumBody">
                    {t('checkIn.challengeTitle', {
                      count: challengeDays,
                    })}
                  </Typography>
                  <Grid
                    container
                    sx={{
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography aria-hidden color="primary" variant="mediumBody">
                      {`${displayCheckedDays}/${challengeDays}`}
                    </Typography>
                  </Grid>
                </Stack>
                <Stack
                  aria-label={t('checkIn.challenge.day' + displayCheckedDays)}
                  direction="row"
                  role="img"
                  sx={{
                    justifyContent: 'center',
                    position: 'relative',
                    width: '100%',
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: 'stroke.border',
                      height: '1px',
                      left: { sm: 16, xs: 12 },
                      position: 'absolute',
                      right: { sm: 16, xs: 12 },
                      top: { sm: 16, xs: 12 },
                    }}
                  />
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: 'space-between',
                      position: 'relative',
                      spacing: 2,
                      width: '100%',
                    }}
                  >
                    {challengeSteps.map(({ check, step }) => {
                      return (
                        <Box
                          key={step}
                          sx={{
                            ...(check
                              ? {
                                  bgcolor: 'primary.main',
                                  color: 'textIcon.inverse',
                                }
                              : {
                                  bgcolor: 'background.paper',
                                  color: 'textIcon.primary',
                                }),
                            alignItems: 'center',
                            border: `1px solid`,
                            borderColor: 'stroke.border',
                            borderRadius: '50%',
                            display: 'flex',
                            flexShrink: 0,
                            height: { sm: 32, xs: 24 },
                            justifyContent: 'center',
                            width: { sm: 32, xs: 24 },
                          }}
                        >
                          {check ? <CheckIcon fontSize="medium" /> : step}
                        </Box>
                      );
                    })}
                  </Stack>
                </Stack>
                <Stack
                  direction="row"
                  spacing={2}
                  sx={(theme) => ({
                    '@media (forced-colors: active)': {
                      border: '1px solid',
                    },
                    alignItems: 'center',
                    backgroundColor: 'surfaces.onContainerHigh',
                    borderLeft: `1px solid ${theme.vars.palette.stroke.borderLow}`,
                    borderRadius: 6,
                    p: 2,
                  })}
                >
                  <GiftIcon color="primary" />
                  <Stack>
                    <Stack direction="row" sx={{ alignItems: 'center' }}>
                      <Typography variant="mediumBody">
                        {t('checkIn.challengeReward')}
                      </Typography>
                      <IconButton
                        color="secondary"
                        id="dailyCheckIn-rewardDescButton"
                        size="small"
                        sx={{ ml: 0.5 }}
                        tooltipProps={{
                          sx: {
                            cursor: 'pointer',
                          },
                          title: t('checkIn.challengeRewardDesc', {
                            count: redeemExpiredDays,
                          }),
                        }}
                      >
                        <InfoOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Typography variant="regularBody">
                      {t('checkIn.challengeRewardUsage')}
                    </Typography>
                  </Stack>
                </Stack>
              </>
            )}
            {!loading && alertProps && (
              <Alert
                iconMapping={{
                  warning: <WarningRoundedIcon color="warning" />,
                }}
                severity={alertProps.type}
                sx={{ boxShadow: 'none' }}
                variant="simple"
              >
                <AlertTitle>{alertProps.title}</AlertTitle>
                <Typography variant="regularBody">{alertProps.desc}</Typography>
              </Alert>
            )}
            {!loading && showEventEndedAlert && (
              <Alert icon={<WarningRoundedIcon color="warning" />} severity="warning" variant="simple">
                <AlertTitle>{t('checkIn.eventEnded')}</AlertTitle>
                <Typography variant="regularBody">
                  {t('checkIn.eventEndedDesc')}
                </Typography>
              </Alert>
            )}
            {showReminderSwitch && (
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="mediumBody">{t('checkIn.reminder')}</Typography>
                <Switch
                  checked={reminderEnabled}
                  data-dd-action-name={t('checkIn.reminder', { lng: 'en' })}
                  id="dailyCheckIn-reminderSwitch"
                  metricsProps={{ v: !reminderEnabled }}
                  onChange={onReminderChange}
                  slotProps={{
                    input: {
                      'aria-label': t('checkIn.reminder'),
                    },
                  }}
                />
              </Stack>
            )}
          </Stack>
        </PopupBody>
      </Popup>
    </InteractiveAwayListener>
  );
};
