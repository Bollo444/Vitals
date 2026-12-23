import { createContext } from 'react';

export const NavigationLayerPathContext = createContext(
  {} as Record<string, MenuID[]>
);
