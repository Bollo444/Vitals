import { Box } from '@vantage/ampersand-ui';
import { createPortal } from 'react-dom';

import { useSpotlight } from './use-spotlight';
import { type SpotStyle } from './use-step';

export const Spotlight: React.FC<{
  style: SpotStyle;
}> = ({ style }) => {
  const { target } = useSpotlight();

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
        sx={{
          backdropFilter: 'blur(12px)',
          inset: 0,
          mask: "url('#spotlight-mask')",
          position: 'absolute',
          WebkitMask: "url('#spotlight-mask')",
        }}
      />
      <Box
        sx={(theme) => ({
          color: 'white',
          inset: 0,
          opacity: 0.4,
          position: 'absolute',
          ...theme.applyStyles('dark', {
            color: 'black',
            opacity: 0.5,
          }),
        })}
      >
        <svg height="100%" width="100%" xmlns="http://www.w3.org/2000/svg">
          <mask
            id="spotlight-mask"
            maskContentUnits="userSpaceOnUse"
            maskUnits="userSpaceOnUse"
          >
            <rect fill="white" height="100%" width="100%" x="0" y="0"></rect>
            <rect
              fill="black"
              height={style.height}
              rx={style.borderRadiusX}
              ry={style.borderRadiusY}
              width={style.width}
              x={style.left}
              y={style.top}
            />
          </mask>
          <rect
            fill="currentcolor"
            height="100%"
            mask="url('#spotlight-mask')"
            width="100%"
            x="0px"
            y="0px"
          ></rect>
        </svg>
      </Box>
      <Box
        sx={{
          borderRadius: `${style.borderRadiusX} / ${style.borderRadiusY}`,
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
          height: style.height,
          left: style.left,
          pointerEvents: 'none',
          position: 'absolute',
          top: style.top,
          width: style.width,
        }}
      />
    </Box>,
    target.current
  );
};
