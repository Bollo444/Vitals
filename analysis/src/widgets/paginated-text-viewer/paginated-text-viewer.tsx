import { GlobalContext } from '@contexts/global';
import { CircularProgress, Stack, Typography } from '@vantage/ampersand-ui';
import Pagination from '@vantage/ampersand-ui/Pagination';
import { paginationItemClasses } from '@vantage/ampersand-ui/PaginationItem';
import { SxProps, Theme } from '@vantage/ampersand-ui/styles';
import { createFullPath, useSanitizeUrl } from '@vantage/core-hooks';
import { useMount } from 'ahooks';
import { useContext, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const DEFAULT_LINES_PER_PAGE = 500;
const HYP_LINES_PER_PAGE = 'PaginatedTextViewerLinesPerPage';

const CENTERED_SX: SxProps<Theme> = {
  alignItems: 'center',
  flex: 1,
  justifyContent: 'center',
};
const SCROLL_SX: SxProps<Theme> = {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  pb: 2,
  px: 2,
};
const TEXT_SX: SxProps<Theme> = {
  fontFamily: 'inherit',
  m: 0,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
};
const PAGINATION_SX: SxProps<Theme> = { justifyContent: 'center', py: 1 };

const useLinesPerPage = (linesPerPage?: number): number => {
  const { hyp } = useContext(GlobalContext);

  if (linesPerPage != null) return linesPerPage;

  const configured = Number(hyp[HYP_LINES_PER_PAGE]);
  return Number.isFinite(configured) && configured > 0
    ? Math.floor(configured)
    : DEFAULT_LINES_PER_PAGE;
};

const paginate = (raw: string, linesPerPage: number): string[] => {
  const blocks = raw.replace(/\r\n/g, '\n').split(/\n\s*\n/);
  const pages: string[] = [];
  let current: string[] = [];
  let currentLines = 0;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const blockLines = block.split('\n').length;
    if (currentLines > 0 && currentLines + blockLines > linesPerPage) {
      pages.push(current.join('\n\n'));
      current = [];
      currentLines = 0;
    }
    current.push(block);
    currentLines += blockLines + 1;
  }

  if (current.length > 0) {
    pages.push(current.join('\n\n'));
  }

  return pages.length > 0 ? pages : [''];
};

export interface PaginatedTextViewerProps {
  linesPerPage?: number;
  onLoaded?: () => void;
  sx?: SxProps<Theme>;
  text?: string;
  url?: string;
}

export const PaginatedTextViewer: React.FC<PaginatedTextViewerProps> = ({
  linesPerPage: linesPerPageProp,
  onLoaded,
  sx,
  text,
  url,
}) => {
  const { t } = useTranslation();
  const sanitizeUrl = useSanitizeUrl();
  const linesPerPage = useLinesPerPage(linesPerPageProp);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<null | string[]>(() =>
    text != null ? paginate(text, linesPerPage) : null
  );
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);

  useMount(async () => {
    if (text != null) {
      onLoaded?.();
      return;
    }
    if (!url) {
      setError(true);
      return;
    }
    try {
      const response = await fetch(sanitizeUrl(createFullPath(url).toString()));
      if (!response.ok) throw new Error(response.statusText);
      const raw = await response.text();
      setPages(paginate(raw, linesPerPage));
      onLoaded?.();
    } catch {
      setError(true);
    }
  });

  const onPageChange = (_: unknown, next: number) => {
    setPage(next);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  return (
    <Stack
      sx={[
        {
          height: '100%',
          minHeight: 0,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {!pages || error ? (
        <Stack sx={CENTERED_SX}>
          {error ? (
            <Typography variant="regularBody">
              {t('iframe.modal.disconnect.title')}
            </Typography>
          ) : (
            <CircularProgress />
          )}
        </Stack>
      ) : (
        <>
          <Stack
            aria-label={t('about.softwareLicenses')}
            ref={scrollRef}
            component="section"
            sx={SCROLL_SX}
            tabIndex={0}
          >
            <Typography component="pre" sx={TEXT_SX} variant="regularBody">
              {pages[page - 1]}
            </Typography>
          </Stack>
          {pages.length > 1 && (
            <Stack direction="row" sx={PAGINATION_SX}>
              <Pagination
                count={pages.length}
                onChange={onPageChange}
                page={page}
                siblingCount={1}
                sx={(theme) => ({
                  '@media (forced-colors: active)': {
                    [`& .${paginationItemClasses.disabled}`]: {
                      color: 'GrayText',
                    },
                    [`& .${paginationItemClasses.page}.${paginationItemClasses.selected}`]:
                      {
                        '&, &:hover': {
                          backgroundColor: 'Highlight',
                          borderColor: 'Highlight',
                          color: 'HighlightText',
                        },
                        forcedColorAdjust: 'none',
                      },
                    [`& .${paginationItemClasses.page}`]: {
                      '&:hover': {
                        borderColor: 'Highlight',
                        color: 'Highlight',
                      },
                      border: '1px solid ButtonText',
                    },
                  },
                  [`& .${paginationItemClasses.disabled}`]: {
                    color: theme.vars.palette.amp.disabled.disabledInverse,
                    opacity: 1,
                  },
                })}
              />
            </Stack>
          )}
        </>
      )}
    </Stack>
  );
};
