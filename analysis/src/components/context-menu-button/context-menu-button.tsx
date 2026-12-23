import './context-menu-button.css';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Grow } from '@vantage/ampersand-ui';
import { FrameClickAwayListener } from '@widgets/frame-click-away-listener/frame-click-away-listener';
import { IconButton } from '@widgets/index';
import { Popup, PopupBody } from '@widgets/popup';
import React from 'react';

import { useContextMenuButton } from './use-context-menu-button';

export type ContextMenuButtonProps<T extends object> = T & {
  onClose: (e: React.KeyboardEvent | React.MouseEvent) => void;
};

export const ContextMenuButton = <T extends object>({
  children = <MoreVertIcon />,
  ContextMenu,
  ContextMenuProps,
  id,
  size,
}: {
  children?: React.ReactNode;
  ContextMenu: React.FC<ContextMenuButtonProps<T>>;
  ContextMenuProps: T;
  id: string;
  size?: React.ComponentProps<typeof IconButton>['size'];
}) => {
  const { buttonRef, open, toggleMenu } = useContextMenuButton(id);
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  const onOpenMenu = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(buttonRef.current);
      toggleMenu(e);
    },
    [toggleMenu, buttonRef]
  );

  return (
    <>
      <IconButton
        aria-haspopup="true"
        id={id}
        onClick={onOpenMenu}
        ref={buttonRef}
        size={size}
        sx={{ color: 'text.primary' }}
        tooltipProps={{
          titleKey: 'moreActions',
        }}
      >
        {children}
      </IconButton>

      <Popup
        anchorEl={anchorEl}
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, -(anchorEl?.offsetHeight ?? 0)],
            },
          },
        ]}
        open={open}
        placement="bottom-end"
        sx={{
          zIndex: 'modal',
        }}
        transition
      >
        {({ TransitionProps }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin: 'right top',
            }}
          >
            <PopupBody
              elevation={3}
              sx={{
                borderRadius: 4,
              }}
            >
              <FrameClickAwayListener
                mouseEvent="onPointerDown"
                onClickAway={toggleMenu}
              >
                <ContextMenu
                  {...ContextMenuProps}
                  onClose={(e) => toggleMenu(e, true)}
                ></ContextMenu>
              </FrameClickAwayListener>
            </PopupBody>
          </Grow>
        )}
      </Popup>
    </>
  );
};
