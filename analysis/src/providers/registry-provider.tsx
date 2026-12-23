import { RegistryContext } from '@contexts/registry';
import { useRegistry } from '@hooks/useRegistry';
import { ReactNode } from 'react';

export interface RegistryProviderProps {
  children?: ReactNode;
}

export const RegistryProvider = (props: RegistryProviderProps) => {
  const registry = useRegistry();
  const { children } = props;
  return (
    <RegistryContext.Provider value={registry}>
      {children}
    </RegistryContext.Provider>
  );
};
