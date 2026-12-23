import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Link, LinkProps } from '@vantage/ampersand-ui';
import { forwardRef } from 'react';

export interface ExternalLinkProps extends Omit<LinkProps, 'rel' | 'target'> {
  endIcon?: boolean;
  iconSize?: number;
}

export const ExternalLink = forwardRef<HTMLAnchorElement, ExternalLinkProps>(
  function ExternalLink(
    { children, endIcon = true, iconSize = 20, ...rest },
    ref
  ) {
    return (
      <Link
        component="a"
        underline="none"
        {...rest}
        ref={ref}
        rel="noopener noreferrer"
        sx={[
          {
            whiteSpace: 'nowrap',
          },
          ...(Array.isArray(rest.sx) ? rest.sx : [rest.sx]),
        ]}
        target="_blank"
      >
        {children}
        {endIcon && (
          <OpenInNewIcon
            sx={{
              fontSize: iconSize,
              ml: 0.5,
              verticalAlign: 'text-bottom',
            }}
          />
        )}
      </Link>
    );
  }
);
