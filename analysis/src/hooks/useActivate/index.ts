import { useEventEmitter } from 'ahooks';

export const useActivate = () => {
  const eventEmitter = useEventEmitter<{
    hash: string;
    origin: string;
    pathname: string;
    search: string;
  }>();

  return {
    eventEmitter,
  };
};
