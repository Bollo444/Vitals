import { createContext } from 'react';

interface IAPServicesProps {
  fetchActiveSubscriptions: () => Promise<null | ValhallaSubscription[]>;
  fetchProducts: (params: {
    origin: string;
  }) => Promise<null | ValhallaProduct[]>;
  products: null | ValhallaProduct[];
  subscriptions: null | ValhallaSubscription[];
}

export const IAPServicesContext = createContext<IAPServicesProps>({
  fetchActiveSubscriptions: async () => [],
  fetchProducts: async () => [],
  products: [],
  subscriptions: [],
});
