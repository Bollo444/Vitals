import type { Global, PreviousGlobal } from '@contexts/global';

import { AppBar } from '@components/app-bar';
import { Client } from '@components/client';
import { GlobalOfflineReminder } from '@components/global-offline-reminder';
import { Layout } from '@components/layout';
import { Navigation } from '@components/navigation';
import {
  navigationInfo,
  resortMenus,
} from '@components/navigation/navigations';
import { Overlay } from '@components/overlay';
import { useNavExpanded } from '@hooks/useNavExpanded';
import { AppProvider } from '@providers/app-provider';
import { type Storage } from '@vantage/core-hooks';
import { useRef } from 'react';
import { HashRouter, Route, Routes } from 'react-router';

import { useApp } from './useApp';

export interface AppProps {
  cache: Storage;
  global: [Global, PreviousGlobal];
}

export const App = ({ cache, global }: AppProps) => {
  const navExpanded = useNavExpanded();
  const nav = {
    ...navExpanded,
    navigationInfo,
    resortMenus,
  };
  const { readyEvent } = useApp();
  const overlay = useRef(<Overlay ready={readyEvent} />);
  const content = useRef(<Client />);
  const navigation = useRef(<Navigation />);
  const appbar = useRef(<AppBar />);
  const reminder = useRef(<GlobalOfflineReminder />);

  return (
    <AppProvider global={global} navigation={nav} storage={cache}>
      <HashRouter>
        <Routes>
          <Route
            element={
              <Layout
                content={content.current}
                left={navigation.current}
                overlay={overlay.current}
                reminder={reminder.current}
                top={appbar.current}
              ></Layout>
            }
            path="/"
          >
            <Route path="*"></Route>
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};
