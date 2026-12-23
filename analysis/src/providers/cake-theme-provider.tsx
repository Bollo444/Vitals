import { deepmerge } from '@mui/utils';
import { createTheme, ThemeProvider, useTheme } from '@vantage/ampersand-ui';
import { blueGrey } from '@vantage/ampersand-ui/colors';
import { ReactNode, useMemo } from 'react';

export interface CakeThemeProviderProps {
  children?: ReactNode;
}

export const CakeThemeProvider = (props: CakeThemeProviderProps) => {
  const { children } = props;
  const hostTheme = useTheme();

  const theme = useMemo(
    () =>
      createTheme({
        breakpoints: hostTheme.breakpoints,
        colorSchemes: deepmerge(hostTheme.colorSchemes, {
          dark: {
            palette: {
              primary: {
                contrastText: 'var(--mui-palette-textIcon-inverse)',
              },
              text: {
                primary: 'var(--mui-palette-textIcon-primary)',
                secondary: 'var(--mui-palette-textIcon-secondary)',
              },
            },
          },
          light: {
            palette: {
              border: blueGrey[300],
              primary: {
                contrastText: 'var(--mui-palette-textIcon-inverse)',
              },
              text: {
                primary: 'var(--mui-palette-textIcon-primary)',
                secondary: 'var(--mui-palette-textIcon-secondary)',
              },
            },
          },
        }),
        components: deepmerge(hostTheme.components, {
          AmpList: {
            styleOverrides: {
              padding: { paddingLeft: 0, paddingRight: 0 },
              root: { gap: 0 },
            },
          },
          AmpListItem: {
            styleOverrides: {
              root: { borderRadius: 0 },
            },
          },
        }),
        cssVariables: {
          colorSchemeSelector: hostTheme.colorSchemeSelector,
          cssVarPrefix: 'mui',
        },
        shape: hostTheme.shape,
        typography: hostTheme.typography,
        zIndex: hostTheme.zIndex,
      }),
    [hostTheme]
  );

  return (
    <ThemeProvider colorSchemeNode={null} storageManager={null} theme={theme}>
      {children}
    </ThemeProvider>
  );
};
