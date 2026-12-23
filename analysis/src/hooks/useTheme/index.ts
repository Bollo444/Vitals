import { GlobalContext } from '@contexts/global';
import { useDarkMode } from '@hooks/useDarkMode';
import { deepmerge } from '@mui/utils';
import { createTheme, Theme } from '@vantage/ampersand-ui';
import { blue, common, grey } from '@vantage/ampersand-ui/colors';
import { enhanceHighContrast } from '@vantage/ampersand-ui/styles';
import { useMount } from 'ahooks';
import { useContext, useEffect } from 'react';

declare module '@vantage/ampersand-ui/styles' {
  interface BreakpointOverrides {
    xxl: true;
  }
  interface Breakpoints {
    contentMaxWidth: {
      lg: number;
      md: number;
      sm: number;
      xl: number;
      xs: number;
      xxl: number;
    };
  }
  interface ErrorPaletteColor {
    contrastText: string;
    dark: string;
    light: string;
  }
  interface InfoPaletteColor {
    contrastText: string;
    dark: string;
    light: string;
  }
  interface Palette {
    border: string;
  }
  interface PaletteOptions {
    border?: string;
  }
  interface SecondaryPaletteColor {
    contrastText: string;
    dark: string;
    light: string;
  }
  interface SuccessPaletteColor {
    contrastText: string;
    dark: string;
    light: string;
  }
  interface TypeAction {
    focusRing: string;
  }
  interface TypeBackground {
    input: string;
  }
  interface TypeText {
    ghost: string;
  }
  interface WarningPaletteColor {
    contrastText: string;
    dark: string;
    light: string;
  }
  interface ZIndex {
    fab: number;
    fabContent: number;
    fabModal: number;
    navigation: number;
    notificationCenter: number;
    reminder: number;
    tutorial: number;
  }
}

declare module '@vantage/ampersand-ui/IconButton' {
  interface IconButtonOwnProps {
    variant?: 'fill' | 'ghost' | 'outline';
  }
  interface IconButtonPropsColorOverrides {
    error: true;
    info: true;
    success: true;
    warning: true;
  }
}

declare module '@vantage/ampersand-ui/CircularProgress' {
  interface CircularProgressPropsColorOverrides {
    error: true;
    info: true;
    success: true;
    warning: true;
  }
}

declare global {
  interface Window {
    theme: Theme;
  }
}

export const defaultFont = createTheme().typography.fontFamily;

export const useLang = (locale: string) => {
  let lang = locale;

  if (locale === 'sr') {
    lang = 'sr-Latn';
  }
  if (['zh-hans', 'zh-hant'].includes(locale)) {
    lang = locale.replace('-h', '-H');
  }
  if (locale === 'pt-br') {
    lang = `pt`;
  }
  useMount(() => {
    document.documentElement.setAttribute('lang', lang);
  });
  const LANGUAGE_FONT_MAP = new Map([
    ['zh-Hans', `'Qihei Lenovo 60S', `],
    ['zh-Hant', `'Qihei Lenovo 60S', `],
  ]);

  return `${LANGUAGE_FONT_MAP.get(lang) ?? ''}${defaultFont}`;
};

export const useTheme = () => {
  const { info } = useContext(GlobalContext);
  const { os } = info;
  const { locale } = os;
  const fontFamily = useLang(locale);
  const mode = import.meta.env.PUBLIC_DEBUG === 'true';
  const { enabled } = useDarkMode();

  const baseTheme = createTheme(
    deepmerge(
      {
        breakpoints: {
          contentMaxWidth: {
            lg: 896,
            md: 740,
            sm: 432,
            xl: 1144,
            xs: 252,
            xxl: 1376,
          },
          values: {
            lg: 1024,
            md: 868,
            sm: 560,
            xl: 1440,
            xs: 0,
            xxl: 2560,
          },
        },
        colorSchemes: {
          light: {},
        },
        components: {
          AmpCard: {
            styleOverrides: {
              root: {
                '@media (forced-colors: active)': {
                  ':not(:has(.AmpCardActionArea-root))': {
                    border: '1px solid',
                  },
                },
                borderRadius: 8,
              },
            },
          },
          AmpCardActionArea: {
            styleOverrides: {
              root: {
                '@media (forced-colors: active)': {
                  '&:hover': {
                    borderColor: 'Highlight',
                    color: 'Highlight',
                  },
                  '.MuiSvgIcon-root': {
                    color: 'unset',
                  },
                  border: '1px solid ButtonBorder',
                },
              },
            },
          },
          AmpCssBaseline: {
            styleOverrides: {
              '@media (forced-colors: active)': {
                iframe: {
                  colorScheme: 'normal',
                },
              },
            },
          },
          AmpTypography: {
            defaultProps: {
              variantMapping: {
                inherit: 'p',
                mediumBody: 'p',
                mediumSubject: 'p',
                regularBody: 'p',
                regularGreeting: 'span',
                regularHero: 'span',
                regularPage: 'span',
                regularSubject: 'p',
                regularSubtitle: 'span',
                regularTitle: 'span',
              },
            },
            styleOverrides: {
              root: ({ ownerState }) => {
                const style = {
                  '@media (forced-colors: active)': {
                    color: 'unset',
                  },
                };
                if (
                  [
                    'mediumSubject',
                    'regularGreeting',
                    'regularHero',
                    'regularPage',
                    'regularSubtitle',
                    'regularTitle',
                  ].includes(ownerState.variant ?? '')
                ) {
                  return {
                    ...style,
                    [`&.AmpTypography-${ownerState.variant}`]: {
                      display: 'block',
                    },
                  };
                }
                return style;
              },
            },
          },
          MuiChip2: {
            styleOverrides: {
              root: {
                '&& .MuiChip2-icon': {
                  '@media (forced-colors: active)': {
                    color: 'inherit',
                  },
                },
                '@media (prefers-color-scheme: dark)': {
                  '.MuiChip2-icon': {
                    color: common.black,
                  },
                },
              },
            },
          },
          MuiSvgIcon: {
            styleOverrides: {
              fontSizeSmall: {
                fontSize: '16px',
              },
            },
          },
        },
        cssVariables: {
          colorSchemeSelector: 'class',
        },
        typography: {
          fontFamily,
        },
        zIndex: {
          appBar: 10,
          fab: 300,
          fabContent: 310,
          fabModal: 320,
          modal: 200,
          navigation: 100,
          notificationCenter: 150,
          reminder: 10,
          snackbar: 400,
          tooltip: 500,
          tutorial: 600,
        },
      },
      enabled
        ? {
            colorSchemes: {
              dark: {
                palette: {
                  action: {
                    focusRing: blue[500],
                  },

                  border: grey[600],
                },
              },
            },
          }
        : {}
    )
  );

  const theme = enhanceHighContrast(baseTheme);

  useEffect(() => {
    if (mode) {
      window.theme = theme;
    }
  }, [mode, theme]);

  return theme;
};
