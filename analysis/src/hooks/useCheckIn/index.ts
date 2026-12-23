import { CheckInState } from '@contexts/check-in';
import { useState } from 'react';

export const useCheckInProvider = () => {
  const [checkInState, setCheckState] = useState<CheckInState>({
    checkedDates: [],
    redeemedTime: 0,
    reminderEnabled: false,
    state: 'inProgress',
    usedTime: 0,
  });

  return {
    checkInState,
    setCheckState,
  };
};
