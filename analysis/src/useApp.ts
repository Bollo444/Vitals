import { useEventEmitter, useMount } from 'ahooks';

export const useApp = () => {
  const readyEvent = useEventEmitter<boolean>();
  useMount(() => {
    readyEvent.emit(true);
  });

  return {
    readyEvent,
  };
};
