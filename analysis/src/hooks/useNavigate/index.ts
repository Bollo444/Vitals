import { useMemoizedFn } from 'ahooks';
import {
  createPath,
  NavigateOptions,
  To,
  useLocation,
  useNavigate as _useNavigate,
} from 'react-router';
import { useLogger } from '../useLogger';

export const useNavigationHistory = () => {
  return () => {
    return window.navigation.entries().map((t) => ({
      url: new URL(t.url!).hash.replace('#', ''),
      id: t.id,
    }));
  };
};

let locationState: {
  [key: string]: any;
} | null = null;
export const getLocationState = () => locationState;

export const useNavigate: () => (
  to: To | number,
  options?: NavigateOptions
) => NavigationResult | void | Promise<void> = () => {
  const navigate = _useNavigate();
  const location = useLocation();
  const { warn } = useLogger();

  return useMemoizedFn((to: To | number, options: NavigateOptions = {}) => {
    if (typeof to !== 'number') {
      // Long discussion here https://github.com/remix-run/history/pull/617,
      // the react router is trying to close to the browser behavior https://whatpr.org/html/3752/browsing-the-web.html#entry-update,
      // however, in the react router, the navigate API is broken again and again, https://github.com/remix-run/history/issues/470#issuecomment-318724168
      const isDuplicate =
        options.replace !== true
          ? // https://url.spec.whatwg.org/#concept-url-equals
            createPath(
              typeof to === 'string'
                ? {
                    pathname: to,
                  }
                : to
            ) === createPath(location)
          : false;

      locationState = options.state;
      options.state = null;
      return navigate(to, {
        ...options,
        replace: isDuplicate ? true : options.replace,
      });
    }

    locationState = null;
    if (to !== -1) {
      warn('navigation only support -1 now ');
      return;
    }

    return window.navigation.back();
  });
};
