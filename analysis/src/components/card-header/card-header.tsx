import './card-header.css';
import { Box, Grid, SxProps, Theme } from '@vantage/ampersand-ui';
import React from 'react';

export const CardHeader = (props: {
  action?: React.ReactNode;
  state?: React.ReactNode[];
  sx?: SxProps<Theme>;
  title: React.ReactNode;
  topTitle?: React.ReactNode;
}) => {
  const { action, state, sx, title, topTitle } = props;

  return (
    <Grid
      container
      sx={[
        {
          alignItems: 'center',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
        title &&
          !topTitle && {
            minHeight: 72,
          },
      ]}
    >
      {title && (
        <Grid
          sx={{
            flex: '1 1 auto',
          }}
        >
          {topTitle && <Box>{topTitle}</Box>}
          <Box>{title}</Box>
        </Grid>
      )}
      {state && state.map((item, index) => <Grid key={index}>{item}</Grid>)}
      {action && <Grid>{action}</Grid>}
    </Grid>
  );
};
