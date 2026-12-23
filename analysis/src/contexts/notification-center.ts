import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { createContext } from 'react';

export interface NotificationCenter {
  deleteEvent: EventEmitter<NotificationItem[]>;
  disturbStateEvent: EventEmitter<{ available: boolean; state: boolean }>;
  newEvent: EventEmitter<NotificationItem[]>;
  readCountEvent: EventEmitter<number>;
  updateDisturbStateEvent: EventEmitter<{
    available: boolean;
    state: boolean;
  }>;
}

export const NotificationCenterContext = createContext(
  null as unknown as NotificationCenter
);
