import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export interface CheckInState {
  checkedDates: number[];
  redeemedTime: number;
  reminderEnabled: boolean;
  state: 'inProgress' | 'redeemed' | 'used';
  usedTime: number;
}

interface CheckInProps {
  checkInState: CheckInState;
  setCheckState: (state: CheckInState) => void;
}

export const CheckInContext = createContext<CheckInProps>({
  checkInState: null as unknown as CheckInState,
  setCheckState: noop,
});
