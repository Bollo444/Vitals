import { NavigationContext } from '@contexts/navigation';
import { retrieveRoute } from '@routes/config';
import { useMemoizedFn, useUnmount } from 'ahooks';
import { useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

const usePageDuration = ({
  cb,
  duration,
  monitorPage,
}: {
  cb: ({ currentPage }: { currentPage: string }) => void;
  duration: number;
  monitorPage: MenuID[];
}) => {
  const { secondaryMenu } = useContext(NavigationContext);
  const location = useLocation();
  const prePage = useRef('');
  const timer = useRef(0);
  const [start, setStart] = useState(false);

  const startMonitor = useMemoizedFn(() => {
    setStart(true);
  });

  const stopMonitor = useMemoizedFn(() => {
    setStart(false);
  });

  const cleanTimer = useMemoizedFn(() => {
    if (!timer.current) {
      return;
    }
    clearInterval(timer.current);
    timer.current = 0;
  });

  const setTimer = useMemoizedFn(() => {
    if (timer.current) {
      cleanTimer();
    }
    timer.current = window.setTimeout(() => {
      cb({
        currentPage: prePage.current,
      });
    }, duration);
  });

  useEffect(() => {
    if (start) {
      const currentPage =
        ((secondaryMenu || retrieveRoute(location.pathname))?.id as MenuID) ??
        '';
      if (monitorPage.includes(currentPage)) {
        if (prePage.current !== currentPage) {
          setTimer();
        }
      } else {
        cleanTimer();
      }
      prePage.current = currentPage;
    } else {
      cleanTimer();
      prePage.current = '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, start, secondaryMenu]);

  useUnmount(() => {
    cleanTimer();
  });

  return { startMonitor, stopMonitor };
};

export { usePageDuration };
