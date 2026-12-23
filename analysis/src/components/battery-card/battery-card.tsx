import './battery-card.css';

import { ContextMenuButton } from '@components/context-menu-button';
import { ProgressRing } from '@components/progress-ring';
import { useAppLoad } from '@hooks/useAppLoad';
import { useBootingAnimation } from '@hooks/useBootingAnimation';
import { Box, Card, type FadeProps, Stack, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { BatteryAlertIconButton } from './icon-button/battery-alert-icon-button';
import { BatteryHealthIconButton } from './icon-button/battery-health-icon-button';
import { BatteryWarrantyIconButton } from './icon-button/battery-warranty-icon-button';
import { useBatteryCard, useBatteryContextMenuItems } from './use-battery-card';

const BatteryCardImpl: React.FC = () => {
  const { chargedPercent, chargingStatus } = useBatteryCard();
  const contextMenuItems = useBatteryContextMenuItems();

  const upperXL = useMinQuery('xl');

  const { t } = useTranslation();
  const { AnimatedComponent, animatedComponentProps, progressRingProps } =
    useBootingAnimation(chargedPercent >= 0);

  return (
    <Card className="battery-card">
      <Stack className="w-full h-full">
        <CardHeader
          action={
            contextMenuItems.length > 0 && (
              <ContextMenuButton
                ContextMenu={ContextMenu}
                ContextMenuProps={{
                  menus: contextMenuItems,
                }}
                id="battery-contextMenuButton"
              />
            )
          }
          state={[
            <BatteryAlertIconButton key={1} />,
            <BatteryWarrantyIconButton key={2} />,
            <BatteryHealthIconButton key={3} />,
          ]}
          sx={{
            px: 3,
            py: {
              lg: 1,
              xl: 2,
              xs: 2,
            },
          }}
          title={<SectionTitle>{t('battery')}</SectionTitle>}
        ></CardHeader>
        <Box className="flex items-center justify-center grow">
          <ProgressRing<FadeProps>
            {...progressRingProps}
            AnimatedComponent={AnimatedComponent as React.FC}
            animatedComponentProps={animatedComponentProps}
            color={chargedPercent >= 20 ? 'info' : 'error'}
            primaryText={chargedPercent >= 0 ? `${chargedPercent}%` : ''}
            secondaryComponent={
              chargingStatus.icon && (
                <chargingStatus.icon
                  color={chargingStatus.iconColor}
                  titleAccess={chargingStatus.iconText}
                />
              )
            }
            value={chargedPercent}
          />
        </Box>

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
          <AnimatedComponent {...animatedComponentProps}>
            <Typography
              align="center"
              component="p"
              sx={{ color: 'text.secondary' }}
              variant={upperXL ? 'regularBody' : 'regularHelper'}
            >
              {chargingStatus.desc}
            </Typography>
          </AnimatedComponent>
        </Box>
      </Stack>
    </Card>
  );
};

export const BatteryCard = withItemView(BatteryCardImpl, {
  usePost: useAppLoad,
}) as typeof BatteryCardImpl;
