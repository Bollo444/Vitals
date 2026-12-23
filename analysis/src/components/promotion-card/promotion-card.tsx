import { useAppLoad } from '@hooks/useAppLoad';
import { Card, CardActions, Grid, Stack, Typography } from '@vantage/ampersand-ui';
import { ContentButton } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useMemoizedFn } from 'ahooks';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { usePromotion } from './use-promotion-card';

const PromotionCardImpl: React.FC = () => {
  const { content: allContent, onAction } = usePromotion();
  const { t } = useTranslation();
  const content = allContent[0];

  const onItemAction = useMemoizedFn(() => {
    onAction(content);
  });

  return (
    <Card sx={{ p: 3 }}>
      <Grid container sx={{ alignItems: 'center', columnGap: 4, height: 1 }}>
        <Grid
          size="auto"
          sx={{
            height: {
              sm: 188,
              xxl: 230,
            },
            width: {
              sm: 188,
              xxl: 230,
            },
          }}
        >
          <img
            alt={t('a11y.promotionCard.background')}
            aria-hidden={true}
            className="w-full h-full"
            decoding="async"
            src={content.image}
          ></img>
        </Grid>
        <Grid size="grow" sx={{ height: 'auto', py: 5 }}>
          <Stack className="justify-between h-full">
            <SectionTitle sx={{ mb: 1 }}>{content.title}</SectionTitle>
            <Grid size="grow">
              <Typography
                sx={{ color: 'text.secondary', minHeight: 80 }}
                variant="regularBody"
              >
                {content.description}
              </Typography>
            </Grid>
            {!!content.actionName && (
              <CardActions sx={{ pt: 3, px: 0 }}>
                <ContentButton
                  id="promotion-actionButton"
                  metricsProps={{
                    v: content.id ? { id: content.id } : undefined,
                  }}
                  name="Promotion.action"
                  onClick={onItemAction}
                  size="small"
                  sx={{
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  variant="fill"
                >
                  {content.actionName}
                </ContentButton>
              </CardActions>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Card>
  );
};

export const PromotionCard = withItemView(PromotionCardImpl, {
  usePost: useAppLoad,
}) as typeof PromotionCardImpl;
