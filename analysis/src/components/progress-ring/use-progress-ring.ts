import { useOnlyQuery } from '@vantage/core-hooks';
import {
  EXTRA_SMALL as XS_FONTSIZE,
  LARGE as L_FONTSIZE,
  MEDIUM as M_FONTSIZE,
  SMALL as S_FONTSIZE,
} from './font-size-consts';
import {
  EXTRA_SMALL as XS_RING_SIZE,
  LARGE as L_RING_SIZE,
  MEDIUM as M_RING_SIZE,
  SMALL as S_RING_SIZE,
} from './ring-size-consts';

export const useProgressRing = ({ size }: { size?: number }) => {
  const xs = useOnlyQuery('xs');
  const sm = useOnlyQuery('sm');
  const md = useOnlyQuery('md');
  const lg = useOnlyQuery('lg');
  const xl = useOnlyQuery('xl');
  const xxl = useOnlyQuery('xxl');
  const breakpoints = [xs, sm, md, lg, xl, xxl];
  const ringSizeMap = [
    S_RING_SIZE,
    S_RING_SIZE,
    L_RING_SIZE,
    XS_RING_SIZE,
    M_RING_SIZE,
    L_RING_SIZE,
  ];
  const fontSizeMap = [
    S_FONTSIZE,
    S_FONTSIZE,
    L_FONTSIZE,
    XS_FONTSIZE,
    M_FONTSIZE,
    L_FONTSIZE,
  ];
  const currentBreakpoint = breakpoints.findIndex((b) => b);
  const ringSize = size || ringSizeMap[currentBreakpoint];

  return {
    ringSize,
    primaryFontSize: fontSizeMap[currentBreakpoint],
    contentPadding:
      typeof ringSize === 'number'
        ? `${ringSize * 0.2}px`
        : `calc(${ringSize} * 0.2)`,
  };
};
