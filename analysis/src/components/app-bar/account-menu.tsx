import AccountFallBackAvatar from '@images/account-fallback-avatar.svg';
import {
  Avatar,
  Box,
  Button,
  Menu,
  Stack,
  Typography,
} from '@vantage/ampersand-ui';
import { MenuItem } from '@widgets/index';
import React, { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { withAppEventContext } from '../app-event/event-context';
import { useAccountMenu } from './use-account-menu';

const AccountMenuImp: React.FC<{
  close: () => void;
  onCheckInOpen: () => void;
  open: boolean;
  openNotificationCenter: () => void;
  showSearch: boolean;
  trigger: RefObject<HTMLElement | null>;
}> = ({
  close,
  onCheckInOpen,
  open,
  openNotificationCenter,
  showSearch,
  trigger,
}) => {
  const {
    clickMenuItem,
    greeting,
    initials,
    menus,
    onClickAway,
    onMenuExited,
    userName,
  } = useAccountMenu({
    close,
    onCheckInOpen,
    open,
    openNotificationCenter,
    showSearch,
  });
  const { t } = useTranslation();

  const menuItems = menus.map((menu) => (
    <MenuItem
      data-dd-action-name={t(menu.label, { lng: 'en' })}
      id={`accountMenu-${menu.id}`}
      key={menu.id}
      metricsProps={menu.metricsProps}
      onClick={() => clickMenuItem(menu)}
      sx={{
        p: 1,
        whiteSpace: 'normal',
        ...(menu.id === 'login' || menu.id === 'logout'
          ? {
              p: 0,
              '&:hover, &:active': {
                bgcolor: 'transparent',
                color: 'inherit',
              },
            }
          : undefined),
      }}
    >
      {menu.id === 'login' || menu.id === 'logout' ? (
        <Button
          color="secondary"
          component="span"
          fullWidth
          size="small"
          startIcon={menu.icon && <menu.icon />}
          tabIndex={-1}
          variant="fill"
        >
          {t(menu.label)}
        </Button>
      ) : (
        <>
          {menu.icon && <menu.icon sx={{ mr: 2 }} />}
          <Typography variant="regularBody">{t(menu.label)}</Typography>
        </>
      )}
    </MenuItem>
  ));

  return (
    <Menu
      anchorEl={trigger.current}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      disablePortal
      onClose={onClickAway}
      open={open}
      slotProps={{
        list: {
          'aria-label': t('a11y.appBar.accountMenu'),
          sx: {
            '& > :first-of-type': { mt: 2 },
            '& > :last-child': { mb: 2 },
            minHeight: 0,
            overflowY: 'auto',
            px: 2,
            py: 0,
          },
        },
        paper: {
          elevation: 3,
          id: 'appBar-accountMenu',
          sx: {
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '70vh',
            overflow: 'hidden',
            width: 222,
          },
        },
        transition: { onExited: onMenuExited },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      variant="menu"
    >
      {greeting && (
        <Stack
          component="li"
          direction="row"
          sx={{ listStyle: 'none', mb: 1, p: 1 }}
        >
          <Avatar
            alt={initials ?? ''}
            size="medium"
            src={initials ? undefined : AccountFallBackAvatar}
          >
            {initials}
          </Avatar>
          <Box sx={{ ml: 2 }}>
            <Typography variant="regularHelper">{`${t(greeting)},`}</Typography>
            <Typography
              sx={{
                display: '-webkit-box',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
                wordBreak: 'break-word',
              }}
              variant="boldBody"
            >
              {`${userName}`}
            </Typography>
          </Box>
        </Stack>
      )}
      {menuItems}
    </Menu>
  );
};

export const AccountMenu = withAppEventContext(AccountMenuImp, {
  parent: 'NavigationLenovoAccount.Submenu',
});
