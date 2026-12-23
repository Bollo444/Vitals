import { withAppEventContext } from '@components/app-event/event-context';
import { DialogProps } from '@hooks/useDialogs';
import React from 'react';

import { useSmartMeeting } from './use-smart-meeting';

const SmartMeetingImpl: React.FC<DialogProps> = () => {
  useSmartMeeting();

  return <React.Fragment />;
};

export const SmartMeeting = withAppEventContext(SmartMeetingImpl, {
  parent: 'SmartMeetingDialog',
});
