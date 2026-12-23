import { withItemView } from '@components/app-event';
import { CardHeader } from '@components/card-header';
import { ProgressRing } from '@components/progress-ring';
import { useAppLoad } from '@hooks/useAppLoad';
import { useBootingAnimation } from '@hooks/useBootingAnimation';
import { Box, Card, type FadeProps, Stack, Typography } from '@vantage/ampersand-ui';
import { useMinQuery } from '@vantage/core-hooks';
import { SectionTitle } from '@widgets/title';
import { useTranslation } from 'react-i18next';

import { useGpuCard } from './use-gpu-card';

const GpuCardImpl: React.FC = () => {
  const { gpuInfo } = useGpuCard();
  const upperXL = useMinQuery('xl');
  const { t } = useTranslation();
  const { AnimatedComponent, animatedComponentProps, progressRingProps } =
    useBootingAnimation(gpuInfo.utilization !== -1);

  return (
    <Card>
      <Stack className="w-full h-full">
        <CardHeader
          sx={{
            px: 3,
            py: {
              lg: 1,
              xl: 2,
              xs: 2,
            },
          }}
          title={<SectionTitle>{t('gpu')}</SectionTitle>}
        ></CardHeader>

        <Box className="flex items-center justify-center grow">
          <ProgressRing<FadeProps>
            {...progressRingProps}
            AnimatedComponent={AnimatedComponent as React.FC}
            animatedComponentProps={animatedComponentProps}
            color="primary"
            primaryText={`${
              gpuInfo.utilization === -1 ? 0 : gpuInfo.utilization
            }%`}
            secondaryText={t('utilization')}
            value={gpuInfo.utilization === -1 ? 0 : gpuInfo.utilization}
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
              {gpuInfo.name}
            </Typography>
          </AnimatedComponent>
        </Box>
      </Stack>
    </Card>
  );
};

export const GpuCard = withItemView(GpuCardImpl, {
  usePost: useAppLoad,
}) as typeof GpuCardImpl;
