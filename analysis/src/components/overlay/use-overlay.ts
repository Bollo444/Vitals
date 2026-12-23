import { OverlayContext } from '@contexts/overlay';
import { useMount } from 'ahooks';
import { useCallback, useContext, useState } from 'react';

import { useNonModalLayer } from './non-modal/use-non-modal';

export const useOverlay = () => {
  const { setImpl, updateFixedVisible } = useContext(OverlayContext);
  useMount(() => {
    setImpl({ setFixedVisible: updateFixedVisible });
  });
  const handleLenaAvailabilityChange = useCallback(
    (visible: boolean) => updateFixedVisible('lena', visible),
    [updateFixedVisible]
  );
  const [dialogDisableEnforceFocus, setDialogDisableEnforceFocus] =
    useState(false);
  const [nonModalVisible, setNonModalVisible] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const handleNonModalVisibleChange = (visible: boolean) => {
    setNonModalVisible(visible);
  };
  const handleDialogVisibleChange = (visible: boolean) => {
    setDialogVisible(visible);
  };
  const handleChatWindowVisible = (visible: boolean) => {
    setDialogDisableEnforceFocus(visible);
  };
  const isOverlayOpen = dialogVisible || nonModalVisible;

  useNonModalLayer({ onVisibleChange: handleNonModalVisibleChange });

  return {
    dialogDisableEnforceFocus,
    handleChatWindowVisible,
    handleDialogVisibleChange,
    handleLenaAvailabilityChange,
    isOverlayOpen,
  };
};
