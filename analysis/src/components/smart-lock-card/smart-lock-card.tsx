import { useAppLoad } from '@hooks/useAppLoad';
import { useDarkMode } from '@hooks/useDarkMode';
import smartLockCardIllustration from '@images/smart-lock-card-illustration.webp';
import logoDark from '@images/smart-lock-logo-dark.webp';
import logo from '@images/smart-lock-logo.webp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  Box,
  Card,
  CardActions,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@vantage/ampersand-ui';
import Chip from '@vantage/ampersand-ui/Chip';
import { useMaxQuery } from '@vantage/core-hooks';
import { Button } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { useSmartLock } from './use-smart-lock';

const SmartLockCardImpl: React.FC = () => {
  const { online, onPrimaryClick, onSecondaryClick, statusLabels, subscribed } =
    useSmartLock();
  const { t } = useTranslation();
  const { dark } = useDarkMode();
  const status = subscribed ? 'getStarted' : 'purchase';
  const lowerSM = useMaxQuery('sm');

  return (
    <Card>
      <Stack className="w-full h-full">
        <CardHeader
          state={statusLabels.map((label, i) => (
            <Chip
              color="success"
              icon={<CheckCircleIcon fontSize="small" />}
              key={i}
              label={<Typography variant="regularHelper">{label}</Typography>}
              sx={{ height: 24, ml: 1 }}
            />
          ))}
          sx={{
            px: 3,
            py: 2,
          }}
          title={<SectionTitle>{t('smartLock.header.title')}</SectionTitle>}
          topTitle={
            <Box className="flex items-center">
              <Typography
                sx={{ color: 'text.secondary', mr: 1 }}
                variant="regularHelper"
              >
                Powered by
              </Typography>
              <img
                alt="absolute"
                className="img--dark-invert"
                height="10"
                src={dark ? logoDark : logo}
                width="74"
              />
            </Box>
          }
        ></CardHeader>
        <Divider flexItem />

        <Grid
          container
          sx={{
            columnGap: {
              lg: 2,
              xl: 4,
              xs: 4,
            },
            height: 1,
            px: 3,
            py: {
              xl: 4,
              xs: 3,
            },
          }}
        >
          <Grid size="grow">
            <Stack className="justify-between h-full">
              <Box>
                <Typography variant="mediumBody">
                  {t('smartLock.content.title')}
                </Typography>
                <Typography sx={{ color: 'text.secondary' }} variant="regularBody">
                  {t('smartLock.content.desc')}
                </Typography>
              </Box>
              <CardActions
                disableSpacing
                sx={{ flexWrap: 'wrap', gap: 1, mt: 1, p: 0 }}
              >
                <Button
                  aria-label={t(`a11y.smartLock.${status}`, {
                    productName: 'Lenovo Smart Lock',
                  })}
                  data-dd-action-name={
                    t(`smartLock.${status}`, { lng: 'en' }) +
                    ' on smart lock card'
                  }
                  disabled={!online}
                  endIcon={subscribed ? <OpenInNewIcon /> : undefined}
                  id={`smartLock-${status}Button`}
                  onClick={onPrimaryClick}
                  size="small"
                  sx={{ textTransform: 'none' }}
                  transProps={{ i18nKey: `smartLock.${status}` }}
                  variant="fill"
                ></Button>
                <Button
                  aria-label={t('a11y.smartProductName.learnMore', {
                    productName: 'Lenovo Smart Lock',
                  })}
                  data-dd-action-name={
                    t('learnMoreSentenceCase', { lng: 'en' }) +
                    ' on smart lock card'
                  }
                  id="smartLock-learnMoreButton"
                  onClick={onSecondaryClick}
                  size="small"
                  sx={{
                    color: 'text.secondary',
                    px: {
                      lg: 0,
                      xl: 2,
                      xs: 2,
                    },
                    textTransform: 'none',
                  }}
                  transProps={{ i18nKey: 'learnMoreSentenceCase' }}
                ></Button>
              </CardActions>
            </Stack>
          </Grid>
          {!lowerSM && (
            <Grid
              size="auto"
              sx={{
                fontSize: 0,
                height: {
                  lg: 144,
                  md: 176,
                  xl: 176,
                  xs: 160,
                  xxl: 208,
                },
                width: {
                  lg: 144,
                  md: 176,
                  xl: 176,
                  xs: 160,
                  xxl: 208,
                },
              }}
            >
              <img
                alt="LenovoSmartLock illustration"
                aria-hidden={true}
                className="w-full h-full"
                src={smartLockCardIllustration}
              ></img>
            </Grid>
          )}
        </Grid>
      </Stack>
    </Card>
  );
};

export const SmartLockCard = withItemView(SmartLockCardImpl, {
  usePost: useAppLoad,
}) as typeof SmartLockCardImpl;
