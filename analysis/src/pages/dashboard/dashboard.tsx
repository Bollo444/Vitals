import { CheckUpdate } from '@components/system-update/check-update';
import { FeatureContentContext } from '@contexts/feature-content';
import { HardwareResourceContext } from '@contexts/hardware-resource';
import { useFeatureContent } from '@hooks/useCMS/use-feature-content';
import { Box } from '@vantage/ampersand-ui';
import React from 'react';

import { useDashboard } from './use-dashboard';

const CheckUpdateMemorized = React.memo(CheckUpdate);

export const Dashboard: React.FC = () => {
  const { cards, cardsStyle, HWResourceEvents } = useDashboard();
  const { contents } = useFeatureContent({ page: 'consumer-dashboard' });

  return (
    <FeatureContentContext.Provider
      value={{
        contents,
      }}
    >
      <HardwareResourceContext.Provider value={HWResourceEvents}>
        <Box id="dashboard" sx={{ py: 4 }}>
          <Box className="flex justify-end" sx={{ mb: 3 }}>
            <CheckUpdateMemorized />
          </Box>
          <Box
            sx={[
              {
                display: 'grid',
                gap: 3,
                gridTemplateColumns: 'repeat(12, 1fr)',
              },
              ...(Array.isArray(cardsStyle) ? cardsStyle : [cardsStyle]),
            ]}
          >
            {cards.map((card) => {
              return <card.component key={card.name} />;
            })}
          </Box>
        </Box>
      </HardwareResourceContext.Provider>
    </FeatureContentContext.Provider>
  );
};
