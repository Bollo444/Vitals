import { useSegment } from '@hooks/useSegment';

export const useDefaultColorMode = () => {
  const { isGaming } = useSegment();

  return isGaming ? 'dark' : undefined;
};
