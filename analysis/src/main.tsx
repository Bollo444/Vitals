import './index.css';

import { Snap } from '@vantage/core-components';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ErrorBoundary, getErrorMessage } from 'react-error-boundary';

import { App } from './App';
import { bootstrap } from './bootstrap';
import { initSnapI18n } from './i18n';

window.chrome.webview.hostObjects.options.ignoreMemberNotFoundError = true;

const Logger = window.VantageShellExtension.Logger;

const { hash } = window.location;
if (hash.startsWith('#/') && !hash.startsWith('#/?protocol=')) {
  window.navigation.navigate('./#/', {
    history: 'replace',
  });
}

navigator.serviceWorker.getRegistrations().then((registrations) => {
  for (const registration of registrations) {
    registration.unregister();
  }
});

const root = ReactDOM.createRoot(document.getElementById('root')!);

try {
  const {
    cache,
    hyp,
    info,
    mfHost,
    prevHyp,
    prevInfo,
    prevTags,
    routeCapabilities,
    rum,
    tags,
  } = await bootstrap();

  root.render(
    <React.StrictMode>
      <ErrorBoundary
        fallback={<Snap fullScreen={true} />}
        onError={(e) => {
          Logger.error(`Error during app initial render: ${getErrorMessage(e)}`);
        }}
      >
        <App
          cache={cache}
          global={[
            {
              hyp,
              info: info!,
              mf: mfHost,
              routeCapabilities,
              rum,
              tags,
            },
            {
              hyp: prevHyp,
              info: prevInfo,
              tags: prevTags,
            },
          ]}
        />
      </ErrorBoundary>
    </React.StrictMode>
  );
} catch (e) {
  if (import.meta.env.DEV) {
    console.error('Error during initial render:', e);
  }

  // This fallback UI must guarantee to be rendered
  await initSnapI18n();
  root.render(
    <React.StrictMode>
      <Snap fullScreen={true} />
    </React.StrictMode>
  );
}
