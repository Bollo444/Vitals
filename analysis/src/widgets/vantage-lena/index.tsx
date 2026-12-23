import { useSendAppEvent } from '@components/app-event';
import { IframeModal } from '@components/iframe-modal';
import { GlobalContext } from '@contexts/global';
import { LoginContext } from '@contexts/lenovo-id';
import { useDialog } from '@hooks/useDialog';
import { CakeThemeProvider } from '@providers/cake-theme-provider';
import { DialogProps } from '@vantage/ampersand-ui';
import { retrieveRoute } from '@routes/config';
import { Lena } from '@vantage/lena';
import { useUpdateEffect } from 'ahooks';
import { useContext, useState } from 'react';
import { useNavigate } from '@hooks/useNavigate';

interface Props {
  isOverlayOpen: boolean;
  onAvailabilityChange: (available: boolean) => void;
  onChatWindowVisible: (v: boolean) => void;
}
export const VantageLena = ({
  isOverlayOpen,
  onAvailabilityChange,
  onChatWindowVisible,
}: Props) => {
  const sendAppEvent = useSendAppEvent();
  const dialog = useDialog();
  const { hyp, info } = useContext(GlobalContext);
  const loginInfo = useContext(LoginContext);
  const navigate = useNavigate();

  const openIframeDialog = (url: string) => {
    dialog.openDialog(IframeModal, {
      childrenProps: { name: 'LenaBot', url },
      dialogProps: {
        sx: (theme) => ({
          zIndex: theme.zIndex.fabModal,
        }),
      },
    });
  };

  const openDialog = (
    Com: React.FC<unknown>,

    dialogProps: Omit<DialogProps, 'onClose' | 'open' | 'sx'>
  ) => {
    dialog.openDialog(Com, {
      dialogProps: {
        disableEnforceFocus: false,
        sx: (theme) => ({
          zIndex: theme.zIndex.fabModal,
        }),
        ...dialogProps,
      },
    });
  };

  const [chatWindowVisible, setChatWindowVisible] = useState(false);

  const onChatWindowVisibilityChange = (visible: boolean) => {
    setChatWindowVisible(visible);
  };
  useUpdateEffect(() => {
    onChatWindowVisible(chatWindowVisible);
  }, [chatWindowVisible]);

  return (
    <CakeThemeProvider>
      <Lena
        hypothesis={hyp as any}
        isOverlayOpen={isOverlayOpen}
        lenovoId={loginInfo.userGuid}
        machineInfo={info}
        onAvailabilityChange={onAvailabilityChange}
        onChatWindowVisibilityChange={onChatWindowVisibilityChange}
        openDialog={openDialog}
        openIframeDialog={openIframeDialog}
        retrieveRoute={retrieveRoute}
        sendAppEvent={sendAppEvent}
        navigate={navigate}
      />
    </CakeThemeProvider>
  );
};
