import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import MuiBreadcrumbs, { BreadcrumbsProps as MuiBreadcrumbsProps } from '@vantage/ampersand-ui/Breadcrumbs';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

export const Breadcrumbs = forwardRef<
  typeof MuiBreadcrumbs,
  MuiBreadcrumbsProps
>((props, ref) => {
  const { t } = useTranslation();
  return (
    <MuiBreadcrumbs
      component="nav"
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label={t('a11y.widgets.breadcrumbs')}
      ref={ref}
      {...props}
    />
  );
});
