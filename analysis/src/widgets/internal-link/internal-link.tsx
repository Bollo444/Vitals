import { useNavigate } from '@hooks/useNavigate';
import { Link, LinkProps } from '@vantage/ampersand-ui';
import { forwardRef } from 'react';
import { LinkProps as RouterLinkProps } from 'react-router';

import { LinkIcon, LinkIconProps } from '../link-icon/link-icon';

declare module 'react-router' {
  interface LinkProps {
    navigateTo?: number; // to distinguish from the `to` prop, only accepts a number for navigate back
  }
}

export const InternalLink = forwardRef<
  HTMLAnchorElement,
  LinkIconProps & LinkProps & RouterLinkProps
>(function InternalLink({ endIcon, navigateTo, to, ...rest }, ref) {
  const navigate = useNavigate();

  return (
    <Link
      color="inherit"
      component="a"
      href="#"
      ref={ref}
      underline="none"
      {...rest}
      onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        const target = to || navigateTo;
        if (target) {
          navigate(target);
        }

        rest.onClick?.(event);
      }}
      sx={[
        {
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        },
        ...(Array.isArray(rest.sx) ? rest.sx : [rest.sx]),
      ]}
    >
      {rest.children}
      <LinkIcon endIcon={endIcon} />
    </Link>
  );
});
