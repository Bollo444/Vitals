import {
  createSvgIcon,
  extendTheme,
  SxProps,
  Theme,
  useTheme,
} from '@vantage/ampersand-ui';
import { grey } from '@vantage/ampersand-ui/colors';

const SecuredWiFiBase = createSvgIcon(
  <svg
    height="65"
    viewBox="0 0 64 65"
    width="64"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      className="bottom"
      d="M41.4136 46.8933L32.0002 56.3333L22.5869 46.8933C24.9869 44.4933 28.3202 43 32.0002 43C35.6802 43 39.0136 44.4933 41.4136 46.8933Z"
    />
    <path
      className="middle"
      d="M32 27C40.08 27 47.4133 30.28 52.6933 35.5867L47.04 41.24C43.2 37.4 37.8666 35 32 35C26.1333 35 20.8 37.4 16.96 41.2667L11.3066 35.6133C16.5866 30.28 23.92 27 32 27Z"
    />
    <path
      className="top"
      d="M64 24.28L58.3467 29.96C51.6 23.1867 42.2667 19 32 19C21.7333 19 12.4 23.1867 5.65333 29.96L0 24.28C8.18667 16.0667 19.4933 11 32 11C44.5067 11 55.8133 16.0667 64 24.28Z"
    />
    <path
      className="lock"
      d="M61.3333 51V48.3333C61.3333 45.4 58.9333 43 56 43C53.0667 43 50.6667 45.4 50.6667 48.3333V51C49.2 51 48 52.2 48 53.6667V61.6667C48 63.1333 49.2 64.3333 50.6667 64.3333H61.3333C62.8 64.3333 64 63.1333 64 61.6667V53.6667C64 52.2 62.8 51 61.3333 51ZM58.6667 51H53.3333V48.3333C53.3333 46.8667 54.5333 45.6667 56 45.6667C57.4667 45.6667 58.6667 46.8667 58.6667 48.3333V51Z"
    />
  </svg>,
  'SecuredWiFi'
);

const SecuredWiFi = (props: { bars: number; sx: SxProps<Theme> }) => {
  const theme = useTheme<ReturnType<typeof extendTheme>>();
  return (
    <SecuredWiFiBase
      sx={[
        ...(Array.isArray(props.sx) ? props.sx : [props.sx]),
        {
          '& .lock': {
            fill: theme.vars.palette.info.main,
          },

          '& > *': {
            fill: grey[400],
          },

          '@media (forced-colors: active)': {
            '& .lock': {
              fill: 'ButtonText',
              filter: 'grayscale(1)',
              forcedColorAdjust: 'revert',
            },
            '& > *': {
              fill: 'Highlight',
            },
            '& > .ethernet': {
              fill: 'ButtonText',
              filter: 'grayscale(1)',
              forcedColorAdjust: 'revert',
            },
            [`& :nth-child(n+1):nth-child(-n+${props.bars})`]: {
              fill: 'ButtonText',
              filter: 'grayscale(1)',
              forcedColorAdjust: 'revert',
            },

            filter: 'unset',
          },

          [`& :nth-child(n+1):nth-child(-n+${props.bars})`]: {
            fill: theme.vars.palette.info.main,
          },
        },
      ]}
    />
  );
};

const UnSecuredWiFiBase = createSvgIcon(
  <svg
    height="64"
    viewBox="0 0 64 64"
    width="64"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      className="bottom"
      d="M41.4136 46.8933L32.0002 56.3333L22.5869 46.8933C24.9869 44.4933 28.3202 43 32.0002 43C35.6802 43 39.0136 44.4933 41.4136 46.8933Z"
    />
    <path
      className="middle"
      d="M32 27C40.08 27 47.4133 30.28 52.6933 35.5867L47.04 41.24C43.2 37.4 37.8666 35 32 35C26.1333 35 20.8 37.4 16.96 41.2667L11.3066 35.6133C16.5866 30.28 23.92 27 32 27Z"
    />
    <path
      className="top"
      d="M64 24.28L58.3467 29.96C51.6 23.1867 42.2667 19 32 19C21.7333 19 12.4 23.1867 5.65333 29.96L0 24.28C8.18667 16.0667 19.4933 11 32 11C44.5067 11 55.8133 16.0667 64 24.28Z"
    />
  </svg>,
  'UnSecuredWiFi'
);

const UnSecuredWiFi = (props: { bars: number; sx: SxProps<Theme> }) => {
  const theme = useTheme<ReturnType<typeof extendTheme>>();
  return (
    <UnSecuredWiFiBase
      sx={[
        ...(Array.isArray(props.sx) ? props.sx : [props.sx]),
        {
          '& > *': {
            fill: grey[400],
          },

          '@media (forced-colors: active)': {
            '& > *': {
              fill: 'Highlight',
            },
            '& > .ethernet': {
              fill: 'ButtonText',
              filter: 'grayscale(1)',
              forcedColorAdjust: 'revert',
            },
            [`& :nth-child(n+1):nth-child(-n+${props.bars})`]: {
              fill: 'ButtonText',
              filter: 'grayscale(1)',
              forcedColorAdjust: 'revert',
            },
            filter: 'unset',
          },

          [`& :nth-child(n+1):nth-child(-n+${props.bars})`]: {
            fill: theme.vars.palette.info.main,
          },
        },
      ]}
    />
  );
};

export { SecuredWiFi, UnSecuredWiFi };
