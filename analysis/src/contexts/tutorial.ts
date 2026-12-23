import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export interface Tutorial {
  action: { current: TutorialAction[] };
  event: EventEmitter<TutorialMessageType>;
}
export type TutorialAction = 'keepAccountMenu' | 'keepNavigation';

export type TutorialMessageType = 'close' | 'open' | 'stepChange';

export const TutorialContext = createContext<Tutorial>({
  action: { current: [] },
  event: {
    emit: noop,
    useSubscription: noop,
  } as unknown as EventEmitter<TutorialMessageType>,
});
