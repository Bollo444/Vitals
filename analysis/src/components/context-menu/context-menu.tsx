import { MenuList, SvgIcon, Typography } from '@vantage/ampersand-ui';
import ListItemIcon from '@vantage/ampersand-ui/ListItemIcon';
import { MenuItem } from '@widgets/index';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { ContextMenuButtonProps } from '../context-menu-button/context-menu-button';

export const ContextMenu = forwardRef<
  HTMLUListElement,
  ContextMenuButtonProps<{
    menus: {
      action: () => void;
      disabled?: boolean;
      icon?: typeof SvgIcon;
      id: string;
      label: string;
    }[];
  }>
>((props, ref) => {
  const { menus, onClose } = props;

  function handleListKeyDown(event: React.KeyboardEvent) {
    if (['Escape', 'Tab'].includes(event.key)) {
      onClose(event);
    }
  }
  const { t } = useTranslation();

  return (
    <MenuList
      autoFocusItem
      onKeyDown={handleListKeyDown}
      ref={ref}
      variant="menu"
    >
      {menus.map((item, index) => (
        <MenuItem
          data-dd-action-name={t(item.label, { lng: 'en' })}
          disabled={item.disabled}
          id={item.id}
          key={`${item.label}-${index}`}
          onClick={(e) => {
            onClose(e);
            item.action();
          }}
        >
          {item.icon && (
            <ListItemIcon>
              <item.icon aria-hidden />
            </ListItemIcon>
          )}
          <Typography variant="regularBody">{t(item.label)}</Typography>
        </MenuItem>
      ))}
    </MenuList>
  );
});

ContextMenu.displayName = 'ContextMenu';
