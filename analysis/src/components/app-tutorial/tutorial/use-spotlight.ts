import { useLayoutEffect, useRef } from 'react';

export const useSpotlight = () => {
  const target = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    let node = document.getElementById('spotlight');
    if (node) target.current = node;
  }, []);

  return {
    target,
  };
};
