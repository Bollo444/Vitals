import { createSvgIcon } from '@vantage/ampersand-ui';
import { ComponentProps } from 'react';

const LogoIcon = createSvgIcon(
  <svg
    fill="none"
    height="32"
    viewBox="0 0 32 32"
    width="32"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M32 0H0V31.9994H32V0Z" fill="#E1251B" />
    <path
      d="M22.0767 21.1919H13.9244V7.42871H10.2861V24.507H22.0767V21.1919Z"
      fill="white"
    />
  </svg>,
  'VantageLogo'
);

export const Logo = (props: ComponentProps<typeof LogoIcon>) => (
  <LogoIcon titleAccess="Lenovo Vantage" {...props} />
);
