import { useAppLoad } from '@hooks/useAppLoad';
import { DownloadAlt, UploadAlt } from '@mui/icons-material';
import { Box, Card, Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { useOnlyQuery } from '@vantage/core-hooks';
import { Tooltip } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { ContextMenuButton } from '../context-menu-button';
import { useNetworkCard } from './use-network-card';

const NetworkCardImpl: React.FC = () => {
  const { contextMenu, networkProps } = useNetworkCard();
  const { t } = useTranslation();
  const large = useOnlyQuery('lg');
  const xs = useOnlyQuery('xs');
  const subtitle = networkProps.security || networkProps.category;

  return (
    <Card>
      <Stack className="w-full">
        <CardHeader
          action={
            <ContextMenuButton
              ContextMenu={ContextMenu}
              ContextMenuProps={{
                menus: contextMenu,
              }}
              id="network-contextMenuButton"
            />
          }
          sx={{
            px: 3,
            py: {
              md: 0,
              xl: 2,
              xs: 2,
            },
          }}
          title={<SectionTitle>{t('network.title')}</SectionTitle>}
        ></CardHeader>

        <Grid
          container
          sx={{
            columnGap: { lg: 2, md: 5, sm: 4, xl: 4, xs: 1, xxl: 6 },
            flexDirection: xs ? 'column' : 'row',
            justifyContent: 'space-between',
            pb: {
              md: 3,
              xl: 3,
              xs: 4,
              xxl: 4,
            },
            pt: {
              lg: 0,
              xl: 1,
              xs: 1,
              xxl: 4,
            },
            px: 3,
          }}
          wrap="nowrap"
        >
          <Grid size={7}>
            <Grid
              container
              sx={{ columnGap: 3, mb: { lg: 2, md: 4, sm: 2, xxl: 4 } }}
            >
              <networkProps.icon
                {...networkProps.iconProps}
                sx={{ height: 60, width: 60 }}
              ></networkProps.icon>

              <Stack
                sx={{
                  justifyContent: 'center',
                  maxWidth: {
                    lg: 100,
                    md: 200,
                    xl: 150,
                    xs: 150,
                    xxl: 250,
                  },
                }}
              >
                <Tooltip title={networkProps.name}>
                  <Typography
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    variant="mediumSubject"
                  >
                    {networkProps.name}
                  </Typography>
                </Tooltip>
                {!!subtitle && (
                  <Tooltip title={subtitle}>
                    <Typography
                      sx={{
                        color: 'text.secondary',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      variant="regularBody"
                    >
                      {subtitle}
                    </Typography>
                  </Tooltip>
                )}
              </Stack>
            </Grid>
            <Stack
              spacing={{ lg: 1, xl: 2, xs: 2 }}
              sx={(theme) => ({
                border: `1px solid ${theme.vars.palette.action.disabled}`,
                borderRadius: 2,
                px: 2,
                py: {
                  md: 1,
                  xs: 2,
                  xxl: 2,
                },
              })}
            >
              <Grid
                container
                sx={{
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Typography>{t('network.status')}</Typography>
                <Typography>{networkProps.status}</Typography>
              </Grid>
              {!!networkProps.signal && (
                <Grid
                  container
                  sx={{
                    justifyContent: 'space-between',
                    width: '100%',
                  }}
                >
                  <Typography>{t('network.signal')}</Typography>
                  <Typography>{networkProps.signal}</Typography>
                </Grid>
              )}
            </Stack>
          </Grid>

          {!xs && (
            <Grid
              container
              size="auto"
              sx={{
                justifyContent: 'center',
              }}
            >
              <Box
                sx={(theme) => ({
                  borderLeft: `1px solid ${theme.vars.palette.action.disabled}`,
                  height: '100%',
                  width: '1px !important',
                })}
              />
            </Grid>
          )}

          <Grid size={{ md: 4, xs: 5 }}>
            <Stack spacing={{ lg: 1, xl: 2, xs: 3, xxl: 5 }}>
              <Stack spacing={1}>
                <Typography variant="mediumBody">{t('network.upload')}</Typography>
                <Grid
                  container
                  sx={{
                    alignItems: 'flex-end',
                    columnGap: 1,
                  }}
                  wrap="nowrap"
                >
                  <UploadAlt
                    color="info"
                    sx={{
                      alignSelf: 'center',
                    }}
                  />
                  <Typography variant={large || xs ? 'regularSubtitle' : 'regularTitle'}>
                    {networkProps.uploadSpeed}
                  </Typography>
                  <Typography variant="regularSubject">
                    {networkProps.uploadUnit}
                  </Typography>
                </Grid>
              </Stack>
              <Stack spacing={1}>
                <Typography variant="mediumBody">{t('download')}</Typography>
                <Grid
                  container
                  sx={{
                    alignItems: 'flex-end',
                    columnGap: 1,
                  }}
                  wrap="nowrap"
                >
                  <DownloadAlt
                    color="info"
                    sx={{
                      alignSelf: 'center',
                    }}
                  />
                  <Typography variant={large || xs ? 'regularSubtitle' : 'regularTitle'}>
                    {networkProps.downloadSpeed}
                  </Typography>
                  <Typography variant="regularSubject">
                    {networkProps.downloadUnit}
                  </Typography>
                </Grid>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Card>
  );
};

export const NetworkCard = withItemView(NetworkCardImpl, {
  usePost: useAppLoad,
}) as typeof NetworkCardImpl;
