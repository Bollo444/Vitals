import { GlobalContext } from '@contexts/global';
import { Box, Card, CardContent, Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { Tooltip } from '@widgets/index';
import { useUpdateEffect } from 'ahooks';
import { useContext, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { SupportProps, useSupportCard } from './use-support-card';

export const SwiperScroll = (props: {
  supports: unknown[];
  visibleIndex: number;
}) => {
  const { info } = useContext(GlobalContext);
  const { t } = useTranslation();

  const { keyDownHandler } = useSupportCard();

  const refObj = useRef<Record<string, HTMLDivElement | null>>({});

  useUpdateEffect(() => {
    refObj?.current[`${props.visibleIndex}-0`]?.focus();
  }, [props.visibleIndex]);

  return (
    <Stack
      direction={'row'}
      sx={{
        overflow: 'auto',
        position: 'relative',
        width: '100%',
      }}
    >
      {props.supports.map((item, index) => {
        return (
          <Box key={`support-container-${index}`}>
            {props.visibleIndex === index + 1 && (
              <Grid
                container
                spacing={1.5}
                sx={{
                  flexShrink: 0,
                  overflowY: 'hidden',
                  pb: 3,
                  pt: 0.25,
                  px: {
                    md: 4.8,
                    xl: 6,
                    xs: 7,
                    xxl: 8,
                  },
                  width: '100%',
                }}
              >
                {(item as SupportProps[]).map((items: SupportProps, jndex) => {
                  return (
                    <Grid
                      key={`support-item-${jndex}`}
                      size={{ md: 6, xs: 12 }}
                    >
                      <Card
                        id={`support-item-${items.id}`}
                        onClick={() => items.action?.()}
                        onKeyDown={(event) => keyDownHandler(event, items)}
                        ref={(r) => {
                          refObj.current[`${index}-${jndex}`] = r;
                        }}
                        role="button"
                        sx={(theme) => ({
                          '&:focus-visible': {
                            outline: `2px solid ${theme.vars.palette.action.focusRing}`,
                          },
                          '&:hover': {
                            backgroundColor: 'action.hover',
                          },
                          border: '1px solid',
                          borderColor: 'border',
                          borderRadius: 2,
                          boxShadow: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          height: '100%',
                          justifyContent: 'center',
                          minHeight: '100px',
                          width: '100%',
                        })}
                        tabIndex={0}
                      >
                        <CardContent
                          sx={{
                            alignItems: 'center',
                            display: 'flex',
                            flexDirection: 'column',
                            width: '100%',
                          }}
                        >
                          {items.icon && (
                            <items.icon
                              sx={{ color: 'primary.main', marginBottom: 1 }}
                            />
                          )}

                          <Tooltip placement="top" title={t(items.label)}>
                            <Typography
                              aria-label={t(items.label)}
                              id={`${items.label}-item-title`}
                              sx={{
                                overflow: 'hidden',
                                textAlign: 'center',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                width: '100%',
                              }}
                              variant="mediumBody"
                            >
                              {t(items.label)}
                            </Typography>
                          </Tooltip>

                          {info.os.locale === 'en' && (
                            <Typography
                              aria-label={items.desc}
                              id={`${items.label}-item-desc`}
                              sx={{
                                display: {
                                  lg: 'none',
                                  md: 'block',
                                },
                                fontSize: '12px',
                                textAlign: 'center',
                                width: '100%',
                              }}
                              variant="regularBody"
                            >
                              {items.desc}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
                {[...Array(4 - (item as []).length)].map((_, i) => {
                  return (
                    <Grid
                      key={`block-item-${i}`}
                      size={{ md: 6, xs: 12 }}
                      sx={{
                        border: '1px solid transparent',
                        borderColor: 'border',
                        borderRadius: 2,
                        boxShadow: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'center',
                        minHeight: '100px',
                        pb: 3,
                        pt: 0.25,
                        px: {
                          md: 4.8,
                          xl: 6,
                          xs: 7,
                          xxl: 8,
                        },
                        visibility: 'hidden',
                        width: '100%',
                      }}
                    >
                      <Card
                        sx={{
                          '@media (forced-colors: active)': {
                            border: '0 !important',
                          },
                        }}
                      ></Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        );
      })}
    </Stack>
  );
};

SwiperScroll.displayName = 'SwiperScroll';
