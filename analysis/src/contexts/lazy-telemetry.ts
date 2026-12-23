import type { AppEvent, AppEventType } from '@components/lazy-telemetry';

import { delay } from 'es-toolkit/compat';
import { createContext } from 'react';

let queue: AppEvent<AppEventType>[] = [];
const sendToCache = (event: AppEvent<AppEventType>) => {
  queue.push(event);
};
let sendToRemote: (event: AppEvent<AppEventType>) => void;
let send = sendToCache;
const setSender = (v: (event: AppEvent<AppEventType>) => void) => {
  if (queue.length > 0) {
    queue.forEach((event) => v(event));
  }
  queue = [];
  send = v;
  sendToRemote = v;
};

const setDelay = () => {
  if (sendToRemote) {
    send = sendToCache;
    delay(() => {
      setSender(sendToRemote!);
    }, 1000);
  }
};

export const LazyTelemetryContext = createContext({
  getSend: () => (event: AppEvent<AppEventType>) => {
    send(event);
  },
  setDelay,
  setSend: setSender,
});
