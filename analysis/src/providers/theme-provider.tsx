import { useDarkMode } from '@hooks/useDarkMode';
import { useDefaultColorMode } from '@hooks/useDefaultColorMode';
import { useTheme } from '@hooks/useTheme';
import {
  CssBaseline,
  ThemeProvider as MuiThemeProvider,
  StorageManager,
  useColorScheme,
} from '@vantage/ampersand-ui';
import { ReactNode, useEffect, useRef } from 'react';

export interface ThemeProviderProps {
  children?: ReactNode;
}

const VALID_COLOR_MODES = new Set(['dark', 'light', 'system']);

const storageManager: StorageManager = ({ key }) => {
  return {
    get(defaultValue: string) {
      let value: string | undefined;
      try {
        value = window.localStorage.getItem(key) || undefined;
        if (!value) {
          window.localStorage.setItem(key, defaultValue);
        }
        value = window.localStorage.getItem(key) as string;
      } catch {}
      if (value && !VALID_COLOR_MODES.has(value)) {
        return defaultValue;
      }
      return value || defaultValue;
    },
    set: (value) => {
      if (window) {
        try {
          window.localStorage.setItem(key, value);
        } catch {}
      }
    },
    subscribe: (handler) => {
      const listener = (event: StorageEvent) => {
        const value = event.newValue;
        if (event.key === key) {
          handler(value);
        }
      };
      window.addEventListener('storage', listener);
      return () => {
        window.removeEventListener('storage', listener);
      };
    },
  };
};

const ThemeGuard = () => {
  const { enabledBefore } = useDarkMode();
  const cleared = useRef(false);

  if (!cleared.current && enabledBefore === false) {
    localStorage.removeItem('amp-mode');
    localStorage.removeItem('mui-mode');
    cleared.current = true;
  }

  return null;
};

const ThemeModeSync = () => {
  const { enabled } = useDarkMode();
  const { mode: colorSchemeMode } = useColorScheme();

  useEffect(() => {
    if (enabled && colorSchemeMode) {
      window.localStorage.setItem('mui-mode', colorSchemeMode);
      window.chrome.webview.hostObjects.vantageAPI.Shell.UpdateTheme(
        JSON.stringify({
          mode: colorSchemeMode,
        })
      );
    }
  }, [colorSchemeMode, enabled]);
  return null;
};

export const ThemeProvider = (props: ThemeProviderProps) => {
  const { children } = props;
  return (
    <>
      <ThemeGuard></ThemeGuard>
      <MuiThemeProvider
        defaultMode={useDefaultColorMode()}
        noSsr
        storageManager={storageManager}
        theme={useTheme()}
      >
        <CssBaseline enableColorScheme />
        <ThemeModeSync></ThemeModeSync>
        {children}
      </MuiThemeProvider>
    </>
  );
};
