import type { Global, PreviousGlobal } from '@contexts/global';

import { useTutorialContext } from '@components/app-tutorial';
import { useGlobalOfflineContext } from '@components/global-offline-reminder';
import { ActivateContext } from '@contexts/activate';
import { CheckInContext } from '@contexts/check-in';
import { GlobalOfflineContext } from '@contexts/global-offline';
import { type Navigation, NavigationContext } from '@contexts/navigation';
import { NotificationCenterContext } from '@contexts/notification-center';
import { SmartServicesContext } from '@contexts/smart-services';
import { TutorialContext } from '@contexts/tutorial';
import { useActivate } from '@hooks/useActivate';
import { useCheckInProvider } from '@hooks/useCheckIn';
import { useNotificationCenterEvents } from '@hooks/useNotificationCenter';
import { useSmartServicesProvider } from '@hooks/useSmartServices';
import { type Storage } from '@vantage/core-hooks';
import { ReactNode } from 'react';

import { ExternalProvider } from './external-provider';
import { RegistryProvider } from './registry-provider';
import { RouteProvider } from './route-provider';
import { SummaryInfoProvider } from './summary-info-provider';
import { ThemeProvider } from './theme-provider';

export interface AppProviderProps {
  children: ReactNode;
  global: [Global, PreviousGlobal];
  navigation: Navigation;
  storage: Storage;
}

export const AppProvider = (props: AppProviderProps) => {
  const { children, global, navigation, storage } = props;

  const activate = useActivate();

  const notificationCenter = useNotificationCenterEvents();
  const tutorial = useTutorialContext();
  const globalOffline = useGlobalOfflineContext();
  const smartServices = useSmartServicesProvider();
  const checkIn = useCheckInProvider();

  return (
    <ExternalProvider global={global} storage={storage}>
      <SummaryInfoProvider>
        <RegistryProvider>
          <ThemeProvider>
            <RouteProvider>
              <ActivateContext.Provider value={activate}>
                <NavigationContext.Provider value={navigation}>
                  <NotificationCenterContext.Provider
                    value={notificationCenter}
                  >
                    <TutorialContext.Provider value={tutorial}>
                      <GlobalOfflineContext.Provider value={globalOffline}>
                        <SmartServicesContext.Provider value={smartServices}>
                          <CheckInContext.Provider value={checkIn}>
                            {children}
                          </CheckInContext.Provider>
                        </SmartServicesContext.Provider>
                      </GlobalOfflineContext.Provider>
                    </TutorialContext.Provider>
                  </NotificationCenterContext.Provider>
                </NavigationContext.Provider>
              </ActivateContext.Provider>
            </RouteProvider>
          </ThemeProvider>
        </RegistryProvider>
      </SummaryInfoProvider>
    </ExternalProvider>
  );
};
