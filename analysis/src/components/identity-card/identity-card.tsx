import { useAppLoad } from '@hooks/useAppLoad';
import { useDarkMode } from '@hooks/useDarkMode';
import identityCardIllustration from '@images/identity-card-illustration.webp';
import logoDark from '@images/identity-logo-dark.svg';
import logo from '@images/identity-logo.svg';
import { Box, Card, Divider, Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { useMaxQuery, useMinQuery } from '@vantage/core-hooks';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { IdentityCardActions } from './identity-card-actions';

const IdentityCardImpl: React.FC = () => {
  const { t } = useTranslation();
  const { dark } = useDarkMode();

  const isUpMd = useMinQuery('md');
  const isDownMd = useMaxQuery('md');
  const lowerSM = useMaxQuery('sm');

  return (
    <Card>
      <Stack className="w-full h-full">
        <CardHeader
          sx={{
            px: 3,
            py: 2,
          }}
          title={<SectionTitle>{t('identity.header.title')}</SectionTitle>}
          topTitle={
            <Box className="flex items-center">
              <Typography
                sx={{ color: 'text.secondary', mr: 1 }}
                variant="regularHelper"
              >
                Powered by
              </Typography>
              <img
                alt="norton"
                className="img--dark-invert"
                height="18"
                src={dark ? logoDark : logo}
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
          <Stack direction="row">
            <Grid size="grow">
              <Stack className="justify-between h-full">
                <Box>
                  <Typography variant="mediumBody">
                    {t('identity.content.title')}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary' }} variant="regularBody">
                    {t('identity.content.desc')}
                  </Typography>
                </Box>
                {isUpMd && <IdentityCardActions />}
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
                  alt="LenovoIdentityAdvisor illustration"
                  aria-hidden={true}
                  className="w-full h-full"
                  src={identityCardIllustration}
                ></img>
              </Grid>
            )}
          </Stack>
          {isDownMd && <IdentityCardActions />}
        </Grid>
      </Stack>
    </Card>
  );
};

export const IdentityCard = withItemView(IdentityCardImpl, {
  usePost: useAppLoad,
}) as typeof IdentityCardImpl;
