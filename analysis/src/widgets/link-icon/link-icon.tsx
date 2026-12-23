import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  cloneElement,
  FC,
  isValidElement,
  ReactElement,
  ReactNode,
} from 'react';

export interface LinkIconProps {
  endIcon?: LinkIconType;
}

export type LinkIconType = boolean | ReactNode;

const DefaultLinkIcon = (
  <OpenInNewIcon
    sx={{
      fontSize: 20,
      ml: 0.5,
      verticalAlign: 'text-bottom',
    }}
  />
);

export const LinkIcon: FC<LinkIconProps> = ({
  endIcon = false,
}: LinkIconProps) => {
  if (!endIcon) return null;

  return isValidElement(endIcon)
    ? cloneElement(endIcon as ReactElement, {
        sx: {
          ml: 0.5,
          verticalAlign: 'text-bottom',
          ...((endIcon as ReactElement).props.sx || {}),
        },
      })
    : DefaultLinkIcon;
};
