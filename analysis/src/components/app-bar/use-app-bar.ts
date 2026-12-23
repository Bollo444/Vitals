import { ActivateContext } from '@contexts/activate';
import { AppEventContext } from '@contexts/app-event';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { NavigationContext } from '@contexts/navigation';
import { TutorialContext } from '@contexts/tutorial';
import { useLoginCapability } from '@guards/use-login-capability';
import { useNavigate } from '@hooks/useNavigate';
import { useNonModal } from '@hooks/useNonModal';
import { ROUTER_MAP } from '@root/src/routes/config';
import { useBetweenQuery, useMinQuery } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useUpdate, useUpdateEffect } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { useSendAppEvent } from '../app-event';

export const useNavExpand = () => {
  const navigation = useContext(NavigationContext);
  const { action: tutorialAction } = useContext(TutorialContext);
  const upperXL = useMinQuery('xl');

  const { eventEmitter } = navigation;
  const update = useUpdate();

  eventEmitter.useSubscription(({ value }) => {
    navigation.expanded.current =
      tutorialAction.current.includes('keepNavigation') || value;
    update();
  });

  const onExpandedClick = () => {
    if (tutorialAction.current.includes('keepNavigation')) {
      return;
    }
    if (navigation.mode.current === 'normal') {
      navigation.mode.current = 'sticky';
    }
    navigation.eventEmitter.emit({
      reason: 'user',
      value: !navigation.expanded.current,
    });
  };

  useEffect(() => {
    if (
      tutorialAction.current.includes('keepNavigation') ||
      navigation.mode.current === 'sticky'
    ) {
      return;
    }
    navigation.eventEmitter.emit({ reason: 'reset', value: upperXL });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upperXL]);

  return {
    expanded: navigation.expanded.current,
    onExpandedClick,
  };
};

const useLIDInfo = () => {
  const {
    firstName,
    handleReceiveLoginCode,
    handleReceiveLoginToken,
    handleSilentlyLogin,
    isLoggedIn,
    lastName,
  } = useContext(LoginContext);
  const { eventEmitter } = useContext(ActivateContext);
  const { hyp } = useContext(GlobalContext);

  useMount(() => {
    handleSilentlyLogin();
  });

  const { isLoginSupported } = useLoginCapability();

  const [initials, setInitials] = useState<null | string>();

  const showAvatar = useMemo(
    () => isLoggedIn && hyp['LenovoId'] !== false,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isLoggedIn]
  );

  const updateLenovoIdInfo = useMemoizedFn(() => {
    if (isLoginSupported) {
      const initial = firstName?.charAt(0) + lastName?.charAt(0);
      setInitials(isEmpty(initial) ? null : initial.toUpperCase());
    }
  });

  useMount(() => {
    updateLenovoIdInfo();
  });

  eventEmitter.useSubscription(({ pathname, search }) => {
    if (pathname === '/login') {
      const searchParams = new URLSearchParams(search);
      const state = searchParams.get('state');
      const wust = searchParams.get('lenovoid.wust');
      if (state) {
        const oauthcode = searchParams.get('code');
        if (oauthcode) {
          handleReceiveLoginCode(oauthcode);
        }
      }
      if (wust) {
        handleReceiveLoginToken(wust);
      }
    }
  });

  useUpdateEffect(() => {
    updateLenovoIdInfo();
  }, [isLoggedIn, isLoginSupported, firstName, lastName]);

  return {
    initials,
    showAvatar,
  };
};

export const useAppBar = ({
  openNotificationCenter,
}: {
  openNotificationCenter: () => void;
}) => {
  const { hyp } = useContext(GlobalContext);
  const { parent } = useContext(AppEventContext);
  const { action: tutorialAction, event: tutorialEvent } =
    useContext(TutorialContext);
  const upperSM = useMinQuery('sm');
  const searchBetweenButtons = useBetweenQuery('md', 'xl');
  const showSearchInputAtWidth = useMinQuery('md');

  const {
    closeNonModal: closeAccountMenu,
    open: accountMenuOpen,
    openNonModal: openAccountMenu,
  } = useNonModal('accountMenu');

  const accountMenuAnchor = useRef(null);
  const checkInAnchorWithIcon = useRef(null);
  const [checkInAnchor, setCheckInAnchor] = useState(checkInAnchorWithIcon);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const sendAppEvent = useSendAppEvent();
  const location = useLocation();
  const { initials, showAvatar } = useLIDInfo();

  tutorialEvent.useSubscription((event) => {
    if (event === 'stepChange' || event === 'close') {
      if (!tutorialAction.current.includes('keepAccountMenu')) {
        closeAccountMenu();
      }
    }
  });

  const handleAccountButtonClick = openAccountMenu;

  const handleAccountMenuClose = closeAccountMenu;

  const showSearch = useMemo(() => {
    return (
      ROUTER_MAP['Search'].disabled === false && location.pathname !== '/search'
    );
  }, [location]);

  const showSearchInput = showSearch && showSearchInputAtWidth;
  const showSearchButton = showSearch && upperSM && !showSearchInput;

  const onKeyPress = useMemoizedFn((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (!inputValue) {
        return;
      }
      const params = new URLSearchParams({
        userInput: encodeURI(inputValue.trim()),
      }).toString();
      navigate(`/search?${params}`);
      setInputValue('');

      sendAppEvent({
        payload: {
          n: (e.target as HTMLElement).id,
          p: 'input',
          parent,
        },
        type: 'feature-click',
      });
    }
  });

  const onInputChanged = useMemoizedFn(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.currentTarget.value);
    }
  );

  const handleClearClick = useMemoizedFn(() => {
    setInputValue('');
    inputRef.current?.focus();
  });

  const { eventEmitter: activateEmitter } = useContext(ActivateContext);

  activateEmitter.useSubscription(({ pathname }) => {
    if (hyp['NotificationCenter'] === true && pathname === '/message-center') {
      openNotificationCenter();
    }
  });

  const showAccount = !hyp['DisableAccount'];

  useEffect(() => {
    setCheckInAnchor(upperSM ? checkInAnchorWithIcon : accountMenuAnchor);
  }, [upperSM]);

  return {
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
    showAvatar,
    showFeatureIcons: upperSM,
    showSearch,
    showSearchButton,
    showSearchInput,
  };
};
