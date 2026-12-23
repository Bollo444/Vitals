import { Box, Modal } from '@vantage/ampersand-ui';
import { createPortal } from 'react-dom';

import { useFloater } from './use-floater';
import { type SpotStyle } from './use-step';

export const Floater: React.FC<{
  component: React.ReactNode;
  placement: Placement;
  show: boolean;
  spotStyle: SpotStyle;
}> = ({ component, placement, show, spotStyle }) => {
  const { floatStyle, refs, target, transitionStyles } = useFloater({
    placement,
    show,
  });

  if (!target.current) return null;

  return createPortal(
    <Box
      sx={{
        height: '100vh',
        left: 0,
        overflow: 'hidden',
        position: 'fixed',
        top: 0,
        width: '100vw',
        zIndex: 1000,
      }}
    >
      <Box
        ref={refs.setReference}
        sx={{
          height: spotStyle.height,
          left: spotStyle.left,
          position: 'absolute',
          top: spotStyle.top,
          width: spotStyle.width,
        }}
      >
        <Modal
          disableEnforceFocus
          open={show}
          slotProps={{ backdrop: { invisible: true } }}
        >
          <Box
            ref={refs.setFloating}
            sx={{
              ':focus-visible': { outline: 'none' },
              ...floatStyle,
              opacity: show ? 1 : 0,
            }}
            tabIndex={-1}
          >
            <Box sx={{ ...transitionStyles }}>{component}</Box>
          </Box>
        </Modal>
      </Box>
    </Box>,
    target.current
  );
};
