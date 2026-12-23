import { useAppLoad } from '@hooks/useAppLoad';
import deviceInfoBg from '@images/device-info-bg.svg';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Box, Card, CardActions, Grid, List, Stack } from '@vantage/ampersand-ui';
import ListItemIcon from '@vantage/ampersand-ui/ListItemIcon';
import ListItemText from '@vantage/ampersand-ui/ListItemText';
import { Button, ListItemButton } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { ContextMenuButton } from '../context-menu-button';
import { useDeviceInfo } from './use-device-info';

const DeviceInfoCardImpl: React.FC = () => {
  const {
    contextMenuItems,
    copyAll,
    deviceDetailItems,
    deviceImage,
    deviceImageAlt,
    family,
  } = useDeviceInfo();
  const { t } = useTranslation();

  return (
    <Card className="relative @container/deviceInfo">
      <img
        alt={t('a11y.deviceInfo.background')}
        aria-hidden="true"
        className="absolute h-full hidden @[469px]/deviceInfo:block"
        src={deviceInfoBg}
      />
      <Grid
        className="relative"
        container
        sx={{
          columnGap: {
            lg: 0,
            xxl: 2,
          },
          height: 1,
        }}
      >
        <Grid className="hidden @[469px]/deviceInfo:block" size="auto">
          <Box
            className="flex alignItems-center justify-center overflow-hidden"
            sx={(theme) => ({
              boxSizing: 'border-box',
              height: '100%',
              padding: {
                md: theme.spacing(4, 1, 4, 3),
                sm: theme.spacing(4, 1, 4, 3),
                xl: theme.spacing(4, 2, 4, 3),
              },
              width: {
                lg: 0,
                md: 216,
                sm: 160,
                xl: 176,
                xxl: 228,
              },
            })}
          >
            {deviceImage && (
              <img
                alt={deviceImageAlt}
                height="100%"
                src={deviceImage}
                width="100%"
              ></img>
            )}
          </Box>
        </Grid>

        <Grid size="grow">
          <Stack className="w-full h-full">
            <CardHeader
              action={
                contextMenuItems.length > 0 && (
                  <ContextMenuButton
                    ContextMenu={ContextMenu}
                    ContextMenuProps={{
                      menus: contextMenuItems,
                    }}
                    id="deviceInfo-contextMenuButton"
                  />
                )
              }
              sx={{
                px: 3,
                py: {
                  lg: 1,
                  xl: 2,
                  xs: 2,
                },
              }}
              title={<SectionTitle>{family}</SectionTitle>}
            ></CardHeader>

            <Box
              className="grow"
              sx={{
                mt: {
                  xs: 0,
                  xxl: 2,
                },
              }}
            >
              <List
                disablePadding
                sx={(theme) => {
                  const radius =
                    typeof theme.shape.borderRadius === 'number'
                      ? `${theme.shape.borderRadius * 2}px`
                      : `calc(${theme.shape.borderRadius} * 2)`;
                  return {
                    '& li:first-of-type .AmpListItemButton-root': {
                      borderTopLeftRadius: radius,
                      borderTopRightRadius: radius,
                    },
                    '& li:last-of-type .AmpListItemButton-root': {
                      borderBottomLeftRadius: radius,
                      borderBottomRightRadius: radius,
                    },
                    border: `1px solid ${theme.vars.palette.action.disabled}`,
                    borderRadius: 2,
                    mx: 3,
                    overflow: 'hidden',
                  };
                }}
              >
                {deviceDetailItems
                  .filter((i) => i.value)
                  .map(({ action, id, label, value }) => (
                    <li key={id}>
                      <ListItemButton
                        className="flex justify-between"
                        data-dd-action-name={t(label, { lng: 'en' })}
                        id={`deviceInfo-${id}CopyButton`}
                        onClick={action}
                        sx={{
                          height: {
                            lg: 32,
                            xl: 40,
                            xs: 'auto',
                            xxl: 48,
                          },
                        }}
                      >
                        <ListItemText
                          slotProps={{
                            primary: {
                              sx: {
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              },
                              title: t(label),
                              variant: 'regularSubject',
                            },
                          }}
                          sx={{ width: 1 / 2 }}
                        >
                          {t(label)}
                        </ListItemText>
                        <Box
                          className="flex items-center justify-end"
                          sx={{ width: 1 / 2 }}
                        >
                          <ListItemText
                            slotProps={{
                              primary: {
                                align: 'right',
                                sx: {
                                  display: '-webkit-box',
                                  overflow: 'hidden',
                                  WebkitBoxOrient: 'vertical',
                                  WebkitLineClamp: 2,
                                },
                                variant: 'regularSubject',
                              },
                            }}
                            sx={{ pr: 0.5, wordBreak: 'break-all' }}
                            title={value}
                          >
                            {value}
                          </ListItemText>
                          <ListItemIcon
                            aria-label={t('a11y.deviceDetail.copy')}
                            sx={{
                              color: 'text.secondary',
                              minWidth: 'auto',
                              p: 0.5,
                            }}
                          >
                            <ContentCopyIcon fontSize="small"></ContentCopyIcon>
                          </ListItemIcon>
                        </Box>
                      </ListItemButton>
                    </li>
                  ))}
              </List>
            </Box>
            <CardActions
              className="justify-end"
              sx={{
                mb: {
                  lg: 1,
                  xl: 2,
                  xs: 2,
                },
                mx: 2,
              }}
            >
              <Button
                id="deviceInfo-CopyAllButton"
                onClick={copyAll}
                size="small"
                startIcon={<ContentCopyIcon></ContentCopyIcon>}
                transProps={{ i18nKey: 'copyAll' }}
                variant="fill"
              ></Button>
            </CardActions>
          </Stack>
        </Grid>
      </Grid>
    </Card>
  );
};

export const DeviceInfoCard = withItemView(DeviceInfoCardImpl, {
  usePost: useAppLoad,
}) as typeof DeviceInfoCardImpl;
