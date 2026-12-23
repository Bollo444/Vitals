import { NavigationContext } from '@contexts/navigation';
import { useBlurBackgroundEnabled } from '@hooks/useBlurBackground';
import AccountFallBackAvatar from '@images/account-fallback-avatar.svg';
import { Close, NotificationsNone, Search } from '@mui/icons-material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import {
  Avatar,
  Badge,
  Box,
  Grid,
  InputAdornment,
  Slide,
  Stack,
  TextField,
} from '@vantage/ampersand-ui';
import { ExternalLink, IconButton } from '@widgets/index';
import { Popup, PopupBody } from '@widgets/popup';
import React, { Suspense, useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { withAppEventContext } from '../app-event/event-context';
import { useItemLoadStatus } from '../app-event/use-send-app-event';
import { AccountMenu } from './account-menu';
import { DailyCheckIn, DailyCheckInIcon } from './daily-check-in/';
import { useAppBar } from './use-app-bar';
import { useFeatureMenu } from './use-feature-menu';

export const AppBarImp: React.FC = () => {
  const { t } = useTranslation();
  const isBlurBackground = useBlurBackgroundEnabled();
  const {
    badgeContent,
    checkInEnabled,
    checkInHasBadge,
    checkInOpen,
    handleCheckInClose,
    handleCheckInOpen,
    handleCloseNotificationCenter,
    handleSearchClick,
    notificationCenterButtonRef,
    NotificationCenterComponent,
    notificationCenterOpen,
    openNotificationCenter,
    showNotificationCenter,
    showUDSMarket,
    udsMarketUrl,
    unreadNotificationCount,
  } = useFeatureMenu();

  const {
    accountMenuAnchor,
    accountMenuOpen,
    checkInAnchor,
    checkInAnchorWithIcon,
    handleAccountButtonClick,
    handleAccountMenuClose,
    handleClearClick,
    initials,
    inputRef,
    inputValue,
    onInputChanged,
    onKeyPress,
    searchBetweenButtons,
    showAccount,
    showFeatureIcons,
    showSearch,
    showSearchButton,
    showSearchInput,
  } = useAppBar({ openNotificationCenter });

  useItemLoadStatus(
    'f',
    'appBar-search',
    { showInput: showSearchInput },
    showSearch
  );
  const { expandButtonRef } = useContext(NavigationContext);

  return (
    <Grid
      component={'header'}
      container
      id="appBar"
      sx={{
        alignItems: 'center',
        backgroundColor: isBlurBackground
          ? 'transparent'
          : 'background.default',
        flexWrap: 'nowrap',
        height: 80,
        justifyContent: 'space-between',
        position: 'absolute',
        px: 3,
        py: 1.5,
        top: 0,
        width: '-webkit-fill-available',
        zIndex: 'appBar',
      }}
    >
      <Grid
        ref={expandButtonRef}
        size="grow"
        sx={{
          ...(searchBetweenButtons && { flex: '0 0 auto' }),
        }}
      ></Grid>
      {showSearchInput ? (
        <Stack
          component="search"
          direction="row"
          sx={{
            maxWidth: 480,
            minWidth: 0,
            mx: 4,
            width: '100%',
          }}
        >
          <TextField
            id="appBar-searchInput"
            inputRef={inputRef}
            onChange={onInputChanged}
            onKeyDown={onKeyPress}
            placeholder={t('search')!}
            slotProps={{
              htmlInput: { 'aria-label': t('a11y.appBar.searchField') },
              input: {
                endAdornment: inputValue ? (
                  <InputAdornment position="start">
                    <IconButton
                      id="appBar-clearButton"
                      onClick={handleClearClick}
                      size="extrasmall"
                      tooltipProps={{
                        titleKey: 'a11y.appBar.clear',
                      }}
                    >
                      <Close />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                sx: (theme) => ({
                  borderRadius: theme.vars.shape.radius[1000],
                  height: 32,
                }),
              },
            }}
            sx={{
              'input[type="search"]::-webkit-search-cancel-button': {
                appearance: 'none',
              },
              width: '100%',
            }}
            type="search"
            value={inputValue}
          />
        </Stack>
      ) : undefined}
      <Stack
        direction="row"
        spacing={2}
        sx={{
          flex: searchBetweenButtons ? '0 0 auto' : 1,
          justifyContent: 'flex-end',
        }}
      >
        {showFeatureIcons && (
          <>
            {showSearchButton && (
              <IconButton
                id="appBar-searchButton"
                onClick={handleSearchClick}
                sx={{ color: 'textIcon.primary', p: 1.5 }}
                tooltipProps={{
                  titleKey: 'a11y.appBar.search',
                }}
              >
                <Search />
              </IconButton>
            )}

            {checkInEnabled && (
              <>
                <IconButton
                  aria-controls="dailyCheckIn-Panel"
                  aria-expanded={checkInOpen ? 'true' : 'false'}
                  aria-haspopup="dialog"
                  aria-label={
                    checkInHasBadge
                      ? t('checkIn.availableReminder')
                      : t('checkIn.dailyTitle')
                  }
                  id="appBar-CheckInButton"
                  onClick={handleCheckInOpen}
                  ref={checkInAnchorWithIcon}
                  sx={{ color: 'textIcon.primary', p: 1.5 }}
                  tooltipProps={{
                    titleKey: 'checkIn.dailyTitle',
                  }}
                >
                  {checkInHasBadge ? (
                    <Badge
                      badgeContent=""
                      color="error"
                      sx={(theme) => ({
                        '& .AmpBadge-badge': {
                          '@media (forced-colors: active)': {
                            borderColor: 'ButtonBorder',
                          },
                          border: `1px solid ${theme.palette.stroke.borderPop}`,
                          borderRadius: '50%',
                          boxSizing: 'border-box',
                          height: 8,
                          minWidth: 'unset',
                          padding: 0,
                          right: 4,
                          top: 4,
                          width: 8,
                        },
                      })}
                    >
                      <DailyCheckInIcon />
                    </Badge>
                  ) : (
                    <DailyCheckInIcon />
                  )}
                </IconButton>
                {checkInEnabled && (
                  <DailyCheckIn
                    anchor={checkInAnchor}
                    onClose={handleCheckInClose}
                    open={checkInOpen}
                  />
                )}
              </>
            )}

            {showNotificationCenter && (
              <>
                <IconButton
                  aria-haspopup="true"
                  aria-label={
                    unreadNotificationCount > 0
                      ? t('notificationCenter.newMessagesReminder', {
                          count: unreadNotificationCount,
                        })
                      : t('notificationCenter.title')
                  }
                  id="appBar-notificationButton"
                  onClick={openNotificationCenter}
                  ref={notificationCenterButtonRef}
                  sx={{ color: 'textIcon.primary', p: 1.5 }}
                  tooltipProps={{
                    titleKey: 'notificationCenter.title',
                  }}
                >
                  <Badge
                    badgeContent={badgeContent}
                    color="error"
                    variant="counter"
                  >
                    <NotificationsNone />
                  </Badge>
                </IconButton>
              </>
            )}
            {showUDSMarket && (
              <IconButton
                component={ExternalLink}
                endIcon={false}
                href={udsMarketUrl}
                id="appBar-udsMarketButton"
                sx={{ color: 'textIcon.primary', p: 1.5 }}
                tooltipProps={{
                  titleKey: 'udsMarketplace',
                }}
              >
                <ShoppingCartOutlinedIcon />
              </IconButton>
            )}
          </>
        )}
        {showAccount && (
          <Box sx={{ position: 'relative' }}>
            <IconButton
              aria-controls="appBar-accountMenu"
              aria-expanded={accountMenuOpen}
              aria-haspopup="true"
              id="appBar-accountButton"
              onClick={handleAccountButtonClick}
              ref={accountMenuAnchor}
              sx={{ color: 'textIcon.primary', p: 0 }}
              tooltipProps={{
                titleKey: 'a11y.appBar.accoutButton',
              }}
            >
              <Avatar
                alt={initials ?? ''}
                size="small"
                src={initials ? undefined : AccountFallBackAvatar}
              >
                {initials}
              </Avatar>
            </IconButton>
            <AccountMenu
              close={handleAccountMenuClose}
              onCheckInOpen={handleCheckInOpen}
              open={accountMenuOpen}
              openNotificationCenter={openNotificationCenter}
              showSearch={showSearch}
              trigger={accountMenuAnchor}
            />
            {checkInEnabled && !showFeatureIcons && (
              <DailyCheckIn
                anchor={checkInAnchor}
                onClose={handleCheckInClose}
                open={checkInOpen}
              />
            )}
          </Box>
        )}
      </Stack>
      {showNotificationCenter && (
        <Popup
          anchorEl={{
            getBoundingClientRect: () =>
              ({
                bottom: 0,
                height: 0,
                left: window.innerWidth,
                right: window.innerWidth,
                top: 0,
                width: 0,
                x: window.innerWidth,
                y: 0,
              }) as DOMRect,
          }}
          onClose={handleCloseNotificationCenter}
          open={notificationCenterOpen}
          placement="bottom-end"
          popperOptions={{ strategy: 'fixed' }}
          role="dialog"
          sx={{
            '@media (forced-colors: active)': {
              outline: 'unset',
            },
            zIndex: (theme) => theme.zIndex.notificationCenter,
          }}
          transition
        >
          {({ TransitionProps }) => (
            <Slide {...TransitionProps} direction="left">
              <PopupBody>
                <Suspense>
                  <NotificationCenterComponent
                    onClose={handleCloseNotificationCenter}
                  ></NotificationCenterComponent>
                </Suspense>
              </PopupBody>
            </Slide>
          )}
        </Popup>
      )}
    </Grid>
  );
};

export const AppBar = withAppEventContext(AppBarImp, {
  parent: 'appBar',
});
