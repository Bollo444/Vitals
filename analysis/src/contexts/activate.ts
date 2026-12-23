import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { createContext } from 'react';

export interface Activate {
  eventEmitter: EventEmitter<{
    hash: string;
    origin: string;
    pathname: string;
    search: string;
  }>;
}

export const ActivateContext = createContext<Activate>({
  eventEmitter: null as unknown as EventEmitter<{
    hash: string;
    origin: string;
    pathname: string;
    search: string;
  }>,
});
