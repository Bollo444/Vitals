import { GlobalContext, PreviousGlobalContext } from '@contexts/global';
import { useMediaQuery } from '@vantage/ampersand-ui';
import { useContext } from 'react';

export const useDarkMode = () => {
  const { hyp } = useContext(GlobalContext);
  const { hyp: previousHyp } = useContext(PreviousGlobalContext);
  const enabled = Boolean(hyp['DarkMode'] ?? true);
  const preferDark = useMediaQuery('(prefers-color-scheme: dark)');

  return {
    dark: enabled && preferDark,
    enabled,
    enabledBefore: previousHyp?.['DarkMode'],
  };
};
