import { Initialization, PostInitialization } from '@components/initialization';
import {
  Global,
  GlobalContext,
  PreviousGlobal,
  PreviousGlobalContext,
} from '@contexts/global';
import { type Storage, StorageContext } from '@vantage/core-hooks';
import { ReactNode } from 'react';

export interface ExternalProviderProps {
  children?: ReactNode;
  global: [Global, PreviousGlobal];
  storage: Storage;
}

export const ExternalProvider = (props: ExternalProviderProps) => {
  const { children, global, storage } = props;
  return (
    <GlobalContext.Provider value={global[0]}>
      <PreviousGlobalContext.Provider value={global[1]}>
        <StorageContext.Provider value={storage}>
          <Initialization />
          {children}
          <PostInitialization />
        </StorageContext.Provider>
      </PreviousGlobalContext.Provider>
    </GlobalContext.Provider>
  );
};
