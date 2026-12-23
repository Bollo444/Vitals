import CloseIcon from '@mui/icons-material/Close';
import { Box, Grid } from '@vantage/ampersand-ui';
import { Snap } from '@vantage/core-components';
import { IconButton } from '@widgets/index';
import React from 'react';

export const FallbackModal: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  return (
    <Grid>
      <Box className="grid" sx={{ m: 2 }}>
        <IconButton
          className="justify-self-end"
          id="aboutClose-Button"
          onClick={onClose}
          tooltipProps={{
            titleKey: 'close',
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
      <Box className="h-full" sx={{ mb: 8, mx: 8, width: 420 }}>
        <Snap />
      </Box>
    </Grid>
  );
};
