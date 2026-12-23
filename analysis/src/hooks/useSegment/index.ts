import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';
const PreGenX = 'System.Profile.Gaming';
const GenX = 'System.Profile.GamingGenX+';

export const useSegment = () => {
  const { isGenX, isPreGenX } = useGamingSystem();
  const isGaming = isGenX || isPreGenX;

  return {
    isConsumer: !isGaming,
    isGaming,
    segment: isGaming ? 'Gaming' : 'Consumer',
  };
};

export const useGamingSystem = () => {
  const { tags } = useContext(GlobalContext);
  const isPreGenX = PreGenX in tags;
  const isGenX = GenX in tags;

  return {
    isGenX,
    isPreGenX,
  };
};
