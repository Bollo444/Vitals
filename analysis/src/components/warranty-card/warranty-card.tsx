import { useAppLoad } from '@hooks/useAppLoad';
import { useBootingAnimation } from '@hooks/useBootingAnimation';
import InfoOutlineIcon from '@mui/icons-material/InfoOutlined';
import { Box, Card, Stack, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { IconButton, Link } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { ContextMenuButton } from '../context-menu-button';
import { BootStage, ProgressRing } from '../progress-ring';
import { useWarrantyCard } from './use-warranty-card';

const WarrantyCardImpl: React.FC = () => {
  const {
    contextMenuItems,
    isRefreshing,
    isShowUpgradeButton,
    lastUpdatedTooltip,
    nearExpired,
    onUpgradeClick,
    ProgressRingIcon,
    progressRingText,
    refreshKey,
    remainingTimeDesc,
    remainingWarrantyPercent,
    ringIconColor,
    warrantyInfo,
  } = useWarrantyCard();

  const upperXL = useMinQuery('xl');

  const { t } = useTranslation();
  const { AnimatedComponent, animatedComponentProps, progressRingProps } =
    useBootingAnimation(warrantyInfo && !isRefreshing, true);

  const [bootStage, updateBootingStage] = useState<BootStage>('booting');
  const isShowDataInfo = !isRefreshing && bootStage === 'booted';

  return (
    <Card>
      <Stack className="w-full h-full">
        <CardHeader
          action={
            <Stack direction="row" sx={{ alignItems: 'center' }}>
              <IconButton
                id="warranty-lastUpdated-info"
                sx={{ color: 'text.primary' }}
                tooltipProps={{
                  title: lastUpdatedTooltip,
                  titleKey: 'warranty.lastUpdated',
                }}
              >
                <InfoOutlineIcon />
              </IconButton>
              <ContextMenuButton
                ContextMenu={ContextMenu}
                ContextMenuProps={{
                  menus: contextMenuItems,
                }}
                id="warranty-contextMenuButton"
              />
            </Stack>
          }
          sx={{
            px: 3,
            py: {
              lg: 1,
              xl: 2,
              xs: 2,
            },
          }}
          title={<SectionTitle>{t('warranty.title')}</SectionTitle>}
        ></CardHeader>

        <Box className="flex items-center justify-center">
          <ProgressRing
            key={refreshKey}
            {...progressRingProps}
            color={nearExpired ? 'warning' : 'info'}
            getBootStage={updateBootingStage}
            primaryComponent={
              <AnimatedComponent
                {...animatedComponentProps}
                in={isShowDataInfo}
              >
                <ProgressRingIcon
                  color={ringIconColor}
                  fontSize="large"
                  titleAccess={progressRingText}
                ></ProgressRingIcon>
              </AnimatedComponent>
            }
            value={remainingWarrantyPercent}
          />
        </Box>

        <AnimatedComponent {...animatedComponentProps} in={isShowDataInfo}>
          <Box
            className="flex items-center justify-center"
            sx={{
              height: {
                xl: 54,
                xs: 52,
                xxl: 68,
              },
            }}
          >
            <Typography
              align="center"
              component="p"
              sx={{ color: 'text.secondary' }}
              variant={upperXL ? 'regularBody' : 'regularHelper'}
            >
              {remainingTimeDesc}
              {isShowUpgradeButton && (
                <>
                  <Typography
                    aria-hidden="true"
                    className="dot__span--hc"
                    component="span"
                    sx={(theme) => ({
                      background: theme.vars.palette.text.disabled,
                      borderRadius: '50%',
                      display: 'inline-flex',
                      height: '4px',
                      margin: '0 5px',
                      verticalAlign: 'middle',
                      width: '4px',
                    })}
                  ></Typography>
                  <Link
                    // @ts-expect-error this should be fixed
                    component="button"
                    id={`warranty-upgrade-link`}
                    onClick={onUpgradeClick}
                    sx={{
                      color: 'primary.main',
                      display: 'inline-flex',
                      verticalAlign: 'bottom',
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '14px',
                      }}
                    >
                      {t('warranty.upgrade')}
                    </Typography>
                  </Link>
                </>
              )}
            </Typography>
          </Box>
        </AnimatedComponent>
      </Stack>
    </Card>
  );
};

export const WarrantyCard = withItemView(WarrantyCardImpl, {
  usePost: useAppLoad,
}) as typeof WarrantyCardImpl;
