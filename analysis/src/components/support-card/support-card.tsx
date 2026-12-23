import { useAppLoad } from '@hooks/useAppLoad';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { Card, Grid, Stack } from '@vantage/ampersand-ui';
import { IconButton } from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { withItemView } from '../app-event';
import { CardHeader } from '../card-header';
import { ContextMenu } from '../context-menu';
import { ContextMenuButton } from '../context-menu-button';
import { SwiperScroll } from './swiper-dom';
import { useSupportCard } from './use-support-card';

const SupportCardImpl: React.FC = () => {
  const { contextMenuItems, handleClick, page, supports } = useSupportCard();
  const { t } = useTranslation();

  const cardRef = useRef<HTMLDivElement>(null);

  const stackRef = useRef<HTMLDivElement>(null);

  const isFirstPage = useMemo(() => {
    return supports?.length > 1 && page === 1;
  }, [supports?.length, page]);

  const isEndPage = useMemo(() => {
    return supports?.length > 1 && page === supports?.length;
  }, [supports?.length, page]);

  return (
    <Card>
      <Stack className="w-full" ref={stackRef}>
        <CardHeader
          action={
            <ContextMenuButton
              ContextMenu={ContextMenu}
              ContextMenuProps={{
                menus: contextMenuItems,
              }}
              id="support-contextMenuButton"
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
          title={<SectionTitle>{t('support.title')}</SectionTitle>}
        ></CardHeader>
        <Grid
          container
          ref={cardRef}
          sx={{
            columnGap: {
              lg: 2,
              xl: 4,
              xs: 4,
            },
            position: 'relative',
            px: 3,
          }}
        >
          {supports.length > 1 && (
            <IconButton
              aria-hidden={isFirstPage}
              color={isFirstPage ? 'inherit' : 'primary'}
              disabled={isFirstPage}
              id="Support-previous-button"
              onClick={(e) => handleClick(e, page - 1)}
              sx={{
                left: '20px',
                mt: -4,
                position: 'absolute',
                top: '50%',
                zIndex: 1,
              }}
              tabIndex={0}
              tooltipProps={{
                titleKey: 'swiper.previous',
              }}
            >
              <KeyboardArrowLeftIcon />
            </IconButton>
          )}
          <SwiperScroll supports={supports} visibleIndex={page} />
          {supports.length > 1 && (
            <IconButton
              aria-hidden={isEndPage}
              color={isEndPage ? 'inherit' : 'primary'}
              disabled={isEndPage}
              id="Support-next-button"
              onClick={(e) => handleClick(e, page + 1)}
              sx={{
                mt: -4,
                position: 'absolute',
                right: '20px',
                top: '50%',
                zIndex: 1,
              }}
              tabIndex={0}
              tooltipProps={{
                titleKey: 'swiper.next',
              }}
            >
              <KeyboardArrowRightIcon />
            </IconButton>
          )}
        </Grid>
      </Stack>
    </Card>
  );
};

export const SupportCard = withItemView(SupportCardImpl, {
  usePost: useAppLoad,
}) as typeof SupportCardImpl;
