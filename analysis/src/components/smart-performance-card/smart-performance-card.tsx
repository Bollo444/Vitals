import { useAppLoad } from '@hooks/useAppLoad';
import { useDarkMode } from '@hooks/useDarkMode';
import smartPerformanceCardIllustration from '@images/smart-performance-card-illustration.webp';
import logoDark from '@images/smart-performance-logo-dark.svg';
import logo from '@images/smart-performance-logo.svg';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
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
import { useSmartPerformance } from './use-smart-performance';

const SmartPerformanceCardImpl: React.FC = () => {
  const { online, onPrimaryClick, onSecondaryClick, statusLabels } =
    useSmartPerformance();
  const { t } = useTranslation();
  const { dark } = useDarkMode();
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
              label={<Typography sx={{ fontSize: 12 }}>{label}</Typography>}
              sx={{ height: 24, ml: 1 }}
            />
          ))}
          sx={{
            px: 3,
            py: 2,
          }}
          title={
            <SectionTitle>{t('smartPerformance.header.title')}</SectionTitle>
          }
          topTitle={
            <Box className="flex items-center">
              <Typography
                sx={{ color: 'text.secondary', mr: 1 }}
                variant="regularHelper"
              >
                Powered by
              </Typography>
              <img
                alt="sutherland"
                className="img--dark-invert"
                height="14"
                src={dark ? logoDark : logo}
                width="79"
              />
            </Box>
          }
        ></CardHeader>
        <Divider flexItem />

        <Grid
          container
          sx={{
            columnGap: { lg: 2, xl: 4, xs: 4 },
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
                  {t('smartPerformance.content.title')}
                </Typography>
                <Typography sx={{ color: 'text.secondary' }} variant="regularBody">
                  {t('smartPerformance.content.desc')}
                </Typography>
              </Box>
              <CardActions
                disableSpacing
                sx={{ flexWrap: 'wrap', gap: 1, mt: 1, p: 0 }}
              >
                <Button
                  aria-label={t('a11y.smartPerformance.scan', {
                    productName: 'Lenovo Smart Performance',
                  })}
                  data-dd-action-name={
                    t('smartPerformance.scan', { lng: 'en' }) +
                    ' on smart performance card'
                  }
                  disabled={!online}
                  id={`smartPerformance-scanButton`}
                  onClick={onPrimaryClick}
                  size="small"
                  sx={{ textTransform: 'none' }}
                  transProps={{ i18nKey: 'smartPerformance.scan' }}
                  variant="fill"
                ></Button>
                <Button
                  aria-label={t('a11y.smartProductName.learnMore', {
                    productName: 'Lenovo Smart Performance',
                  })}
                  data-dd-action-name={
                    t('learnMoreSentenceCase', { lng: 'en' }) +
                    ' on smart performance card'
                  }
                  id={`smartPerformance-learnMoreButton`}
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
                alt="LenovoSmartPerformance illustration"
                aria-hidden={true}
                className="w-full h-full"
                src={smartPerformanceCardIllustration}
              ></img>
            </Grid>
          )}
        </Grid>
      </Stack>
    </Card>
  );
};

export const SmartPerformanceCard = withItemView(SmartPerformanceCardImpl, {
  usePost: useAppLoad,
}) as typeof SmartPerformanceCardImpl;
