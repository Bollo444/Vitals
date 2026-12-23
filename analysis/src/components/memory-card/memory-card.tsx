import { useAppLoad } from '@hooks/useAppLoad';
import { useBootingAnimation } from '@hooks/useBootingAnimation';
import { Box, Card, type FadeProps, Stack, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { ContextMenuButton } from '../context-menu-button';
import { ProgressRing } from '../progress-ring';
import { useMemoryCard } from './use-memory-card';

const MemoryCardImpl: React.FC = () => {
  const { contextMenuItems, memoryInfo } = useMemoryCard();
  const upperXL = useMinQuery('xl');

  const { t } = useTranslation();
  const { AnimatedComponent, animatedComponentProps, progressRingProps } =
    useBootingAnimation(memoryInfo.percent >= 0);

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
              id="memory-contextMenuButton"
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
          title={<SectionTitle>{t('memory.title')}</SectionTitle>}
        ></CardHeader>

        <Box className="flex items-center justify-center grow">
          <ProgressRing<FadeProps>
            {...progressRingProps}
            AnimatedComponent={AnimatedComponent as React.FC}
            animatedComponentProps={animatedComponentProps}
            color={memoryInfo.percent > 95 ? 'error' : 'info'}
            primaryText={`${
              memoryInfo.percent === -1 ? 0 : memoryInfo.percent
            }%`}
            secondaryText={t('used')}
            value={memoryInfo.percent === -1 ? 0 : memoryInfo.percent}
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
              {memoryInfo.used}
              <Typography
                sx={{
                  color: 'text.secondary',
                  mx: 0.5,
                }}
                variant="regularHelper"
              >
                /
              </Typography>
              {memoryInfo.total}
            </Typography>
          </AnimatedComponent>
        </Box>
      </Stack>
    </Card>
  );
};

export const MemoryCard = withItemView(MemoryCardImpl, {
  usePost: useAppLoad,
});
