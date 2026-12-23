import { AppEventContext } from '@contexts/app-event';
import { LazyTelemetryContext } from '@contexts/lazy-telemetry';
import { retrieveRoute } from '@routes/config';
import { useInViewport, useMemoizedFn, useUnmount } from 'ahooks';
import { Options } from 'ahooks/lib/useInViewport';
import { BasicTarget } from 'ahooks/lib/utils/domTarget';
import { debounce } from 'es-toolkit/function';
import { useContext, useEffect, useRef } from 'react';

import { AppEvent, AppEventType } from '../lazy-telemetry';
import { EventPayloadMap, TaskActionProps } from '../lazy-telemetry/app-event';

const useEventBaseInfo = () => () => {
  const routePath = window.location.hash.replace('#', '');
  const page = retrieveRoute(routePath)?.pageName!;
  const ignorePageEnterMetrics =
    retrieveRoute(routePath)?.ignorePageEnterMetrics;
  const tick = new Date().getTime();
  return {
    ignorePageEnterMetrics,
    page,
    tick,
  };
};

const MAX_DELAY = 200;
let loaded = false;
const appLoadedDebounced = debounce((cb) => {
  if (!loaded) {
    loaded = true;
    cb();
  }
}, MAX_DELAY);

export const useSendAppEvent: () => <T extends AppEventType>(p: {
  payload: EventPayloadMap[T];
  type: T;
}) => void = () => {
  const { getSend } = useContext(LazyTelemetryContext);
  const getBase = useEventBaseInfo();
  const sendAppEvent = getSend();
  return (params) => {
    const event: AppEvent<typeof params.type> = {
      payload: {
        ...getBase(),
        ...params.payload,
      },
      type: params.type,
    };

    if (params.type === 'app-loaded') {
      appLoadedDebounced(() => {
        sendAppEvent(event);
      });
      return;
    }
    if (event.type === 'page-enter' && event.payload.ignorePageEnterMetrics) {
      return;
    }

    sendAppEvent(event);
  };
};

export const useTaskAction = <T>(
  task: (...props: any[]) => Promise<T>,
  name?: string,
  resultReducer?: (
    result: Awaited<T>,
    ...props: unknown[]
  ) => TaskActionProps | undefined,
  exceptionReducer?: (
    ex: unknown,
    ...props: unknown[]
  ) => TaskActionProps | undefined
) => {
  const send = useSendAppEvent();
  const sendTaskaction = (r: unknown, d: number, extra?: object) => {
    send({
      payload: {
        c: 1,
        d,
        n: name ?? task.name,
        p: undefined,
        r,
        ...extra,
      },
      type: 'task-action',
    });
  };

  return useMemoizedFn(async (...props: any[]) => {
    sendTaskaction('start', 0);

    const start = Date.now();
    try {
      const result = await task();
      sendTaskaction(
        'end',
        Date.now() - start,
        resultReducer?.(result, ...props)
      );
      return result;
    } catch (ex) {
      sendTaskaction(
        'exception',
        Date.now() - start,
        exceptionReducer?.(ex, ...props)
      );
      throw ex;
    }
  });
};

export const useItemLoadStatus = (
  cat: 'd' | 'f' | 't',
  component?: string,
  ctx: (() => {}) | {} = {},
  loaded = true,
  depends: unknown[] = []
) => {
  const send = useSendAppEvent();
  const context = useContext(AppEventContext);
  const getPayload = useMemoizedFn(() => {
    return {
      cat,
      ctx: typeof ctx === 'function' ? ctx() : ctx,
      n: component || context.parent,
      parent: context.parent,
    };
  });
  const sendLoaded = useMemoizedFn(() => {
    send({
      payload: getPayload(),
      type: 'item-loaded',
    });
  });
  useEffect(() => {
    if (loaded) {
      sendLoaded();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, sendLoaded, ...depends]);

  useUnmount(() => {
    send({
      payload: getPayload(),
      type: 'item-unloaded',
    });
  });
};

export const useItemInViewport = (
  targets: BasicTarget | BasicTarget[],
  options: Options,
  ctx: (() => object) | object = {},
  id?: string
) => {
  const send = useSendAppEvent();
  const context = useContext(AppEventContext);
  const records = useRef(new Set());

  const sendLoaded = (id: string) => {
    const item = records.current.has(id);
    if (!item) {
      records.current.add(id);
      send({
        payload: {
          ctx: typeof ctx === 'function' ? ctx() : ctx,
          n: id,
          parent: context.parent,
        },
        type: 'item-in-viewport',
      });
    }
  };

  useInViewport(targets, {
    callback: (entry) => {
      if (entry.isIntersecting) {
        sendLoaded(id ?? entry.target.id);
      }
    },
    ...options,
  });
};
