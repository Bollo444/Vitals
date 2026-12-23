import { withItemView } from '@components/app-event';
import { CardHeader } from '@components/card-header';
import { ContextMenu } from '@components/context-menu';
import { ContextMenuButton } from '@components/context-menu-button';
import { ProgressRing } from '@components/progress-ring';
import { useAppLoad } from '@hooks/useAppLoad';
import { useBootingAnimation } from '@hooks/useBootingAnimation';
import { Box, Card, type FadeProps, Stack, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { useStorageCard } from './use-storage-card';

const StorageCardImpl: React.FC = () => {
  const { contextMenuItems, highStorageUsage, storageUsage } = useStorageCard();
  const upperXL = useMinQuery('xl');
  const { t } = useTranslation();
  const { AnimatedComponent, animatedComponentProps, progressRingProps } =
    useBootingAnimation(storageUsage.percent !== -1);

  return (
    <Card>
      <Stack className="w-full h-full">
        <CardHeader
          action={
            <ContextMenuButton
              ContextMenu={ContextMenu}
              ContextMenuProps={{
                menus: contextMenuItems,
              }}
              id="storage-contextMenuButton"
            />
          }
          sx={{
            px: 3,
            py: {
              lg: 1,
              xl: 2,
              xs: 2,
            },
          }}
          title={<SectionTitle>{t('storage')}</SectionTitle>}
        ></CardHeader>

        <Box className="flex items-center justify-center grow">
          <ProgressRing<FadeProps>
            {...progressRingProps}
            AnimatedComponent={AnimatedComponent as React.FC}
            animatedComponentProps={animatedComponentProps}
            color={highStorageUsage ? 'error' : 'info'}
            primaryText={`${
              storageUsage.percent === -1 ? 0 : storageUsage.percent
            }%`}
            secondaryText={t('used')}
            value={storageUsage.percent === -1 ? 0 : storageUsage.percent}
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
              sx={{
                color: 'text.secondary',
                width: '100%',
              }}
              variant={upperXL ? 'regularBody' : 'regularHelper'}
            >
              {storageUsage.used}
              <Typography
                sx={{
                  color: 'text.secondary',
                  mx: 0.5,
                }}
                variant="regularHelper"
              >
                /
              </Typography>
              {storageUsage.total}
            </Typography>
          </AnimatedComponent>
        </Box>
      </Stack>
    </Card>
  );
};

export const StorageCard = withItemView(StorageCardImpl, {
  usePost: useAppLoad,
}) as typeof StorageCardImpl;
