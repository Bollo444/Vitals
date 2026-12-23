import { IAPServicesContext } from '@contexts/iap-services';
import { useIAPServices } from '@hooks/useIAPServices';
import { ReactNode } from 'react';

interface IAPServicesProviderProps {
  children?: ReactNode;
}

export const IAPServicesProvider = (props: IAPServicesProviderProps) => {
  const { children } = props;
  const iapServices = useIAPServices();

  return (
    <IAPServicesContext.Provider value={iapServices}>
      {children}
    </IAPServicesContext.Provider>
  );
};
