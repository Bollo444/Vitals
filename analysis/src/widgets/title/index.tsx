import { Typography, TypographyProps } from '@vantage/ampersand-ui';

const createTitle = (
  displayName: string,
  component: 'h1' | 'h2' | 'h3' | 'h4',
  variant: TypographyProps['variant']
) => {
  const Component = (
    props: Omit<TypographyProps<typeof component>, 'component' | 'variant'>
  ) => <Typography component={component} variant={variant} {...props} />;
  Component.displayName = displayName;
  return Component;
};

export const CategoryTitle = createTitle(
  'CategoryTitle',
  'h2',
  'mediumSubject'
);
export const PageTitle = createTitle('PageTitle', 'h3', 'boldPage');
export const SectionTitle = createTitle('SectionTitle', 'h4', 'mediumSubject');
