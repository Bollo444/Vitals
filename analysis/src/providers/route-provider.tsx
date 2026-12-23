import { RouteContext } from '@contexts/route';
import { useRoutes } from '@hooks/useRoutes';
import { routesInfo } from '@routes/routes';
import { lazy, ReactNode } from 'react';

export interface RouteProviderProps {
  children?: ReactNode;
}

const DeviceDetail = lazy(
  () => import('../components/device-detail/device-detail')
);

export const RouteProvider = (props: RouteProviderProps) => {
  const { children } = props;

  const routes = useRoutes(routesInfo);
  const route = {
    ...routes,
    buildinComponents: {
      DeviceDetail: <DeviceDetail />,
    },
  };

  return (
    <RouteContext.Provider value={route}>{children}</RouteContext.Provider>
  );
};
