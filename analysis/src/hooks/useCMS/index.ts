import { useLocalForage } from '@vantage/core-hooks';
import { useRequest } from 'ahooks';
import { CachedData } from 'ahooks/lib/useRequest/src/utils/cache';
import { noop } from 'es-toolkit/function';

export type CMSActionType = 'External' | 'Internal' | 'Protocol';

export interface CMSResponse {
  action?: string;
  actionLink?: string;
  actionType: CMSActionType;
  description?: string;
  displayStartDate?: string;
  expirationDate?: string;
  featureImage?: string;
  filters?: object;
  id?: string;
  position: string;
  priority?: string;
  revision: string;
  title?: string;
}

const useCMS = ({
  cacheKey,
  request,
}: {
  cacheKey: string;
  request: () => Promise<CMSResponse[]>;
}) => {
  const { getItem, setItem } = useLocalForage();

  const { data, run } = useRequest(request, {
    cacheKey: cacheKey,
    getCache: () => getItem(cacheKey),
    manual: true,
    onError: noop,
    setCache: (data: CachedData<CMSResponse[], []>) => {
      setItem(cacheKey, data.data);
    },
  });

  return {
    data,
    run,
  };
};

export { useCMS };
