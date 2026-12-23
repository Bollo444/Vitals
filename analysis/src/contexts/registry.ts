import { SubApp } from '@hooks/useInitSubApp';
import { createContext } from 'react';

export interface Registry {
  subApps: SubApp[];
}

export const RegistryContext = createContext<Registry>({
  subApps: [],
});
