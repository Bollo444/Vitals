import { FeatureContent, FeatureName } from '@hooks/useCMS/use-feature-content';
import { createContext } from 'react';

export const FeatureContentContext = createContext(
  {} as {
    contents: Record<FeatureName, FeatureContent[] | null>;
  }
);
