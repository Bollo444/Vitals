import { useAppState } from './use-app-state';
import { useInitialVersion } from './use-initial-version';
import { useLaunchInfo } from './use-launch-info';
import { useLaunchPerformance } from './use-launch-performance';

export const Initialization = () => {
  useInitialVersion();
  useLaunchInfo();
  useAppState();

  return null;
};

export const PostInitialization = () => {
  useLaunchPerformance();

  return null;
};
