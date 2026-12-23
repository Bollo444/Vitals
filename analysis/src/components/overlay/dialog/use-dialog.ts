import { DialogContext } from '@contexts/dialog';
import { DialogProps, PopperProps } from '@vantage/ampersand-ui';
import { TransitionProps } from '@vantage/ampersand-ui/transitions';
import { Noop } from '@vantage/core-components';
import { useMemoizedFn, useMount, useUpdateEffect } from 'ahooks';
import { type EventEmitter } from 'ahooks/lib/useEventEmitter';
import { useContext, useRef, useState } from 'react';
import React from 'react';
import TinyQueue from 'tinyqueue';

export type ModalOpenResult = 'insufficientPriority';

/*
0: highest
2: default
3: lowest
*/
export type ModalPriority = 0 | 1 | 2 | 3;

export interface ModalProps {
  beforeClose?: () => void;
  childrenProps?: unknown;
  dialogProps?: Omit<DialogProps, 'onClose' | 'open'>;
  disableClose?: boolean;
  isStandardDialog?: boolean;
  priority?: ModalPriority;
}

export interface NonModalProps<K extends TransitionProps> {
  beforeClose?: () => void;
  childrenProps?: unknown;
  popperProps?: Omit<PopperProps, 'open'>;
  transitionProps?: {
    Component: React.ComponentType<K>;
    props: K;
  };
}

interface innerModalProps extends ModalProps {
  fail: (value: ModalOpenResult) => void;
  innerLayer: number;
  innerPolicy: QueuePolicy;
  stepsConfig?: TutorialProps;
  success: () => void;
}

type Layers = 'modal' | 'tutorial';

interface ModalConfig {
  children: null | React.FC;
  isStandardDialog?: boolean;
  open: boolean;
  options: innerModalProps;
}

type QueuePolicy = 'default' | 'exclusive';

const EMPTY_PROMISE = () => Promise.resolve();

const DEFAULT_MODAL_CONFIG: ModalConfig = {
  children: null,
  open: false,
  options: {
    fail: EMPTY_PROMISE,
    innerLayer: 0,
    innerPolicy: 'default',
    success: EMPTY_PROMISE,
  },
};

const DEFAULT_TUTORIAL_CONFIG: ModalConfig = {
  children: null,
  open: false,
  options: {
    fail: EMPTY_PROMISE,
    innerLayer: 1,
    innerPolicy: 'default',
    stepsConfig: {
      highlights: new Map(),
      mode: 'total',
    },
    success: EMPTY_PROMISE,
  },
};

export const useDialogLayer = ({
  onVisibleChange,
  ready,
}: {
  onVisibleChange: (v: boolean) => void;
  ready: EventEmitter<boolean>;
}) => {
  const priorityQueue = useRef(
    new TinyQueue<ModalConfig>(
      [],
      (a, b) => queryPriority(a) - queryPriority(b)
    )
  );
  const layerQueue = useRef<ModalConfig[][]>([[], []]);

  const { setImpl } = useContext(DialogContext);

  const initialized = useRef(false);

  const priorityToPolicy = new Map<ModalPriority, QueuePolicy>([
    [0, 'exclusive'],
    [1, 'default'],
    [2, 'default'],
    [3, 'default'],
  ]);

  const layerToComponent = new Map<Layers, number>([
    ['modal', 0],
    ['tutorial', 1],
  ]);

  ready.useSubscription((isReady) => {
    if (isReady) {
      initLayers();
      openImpl();
      initialized.current = true;
    }
  });

  useMount(() => {
    setImpl({
      closeDialog,
      closeTutorial,
      openDialog,
      openTutorial,
      showBackdrop,
    });
  });

  const [modalConfig, setModalConfig] =
    useState<ModalConfig>(DEFAULT_MODAL_CONFIG);

  const [tutorialConfig, setTutorialConfig] = useState<ModalConfig>(
    DEFAULT_TUTORIAL_CONFIG
  );

  const openDialog: (
    component: React.FC,
    options?: ModalProps & {
      layer?: Layers;
      stepsConfig?: TutorialProps;
    }
  ) => Promise<ModalOpenResult | void> = (component, options) => {
    const { promise, reject, resolve } = (Promise as any).withResolvers();
    const layer = layerToComponent.get(options?.layer ?? 'modal') ?? 0;
    const policy = priorityToPolicy.get(options?.priority ?? 1) ?? 'default';

    const modal: ModalConfig = {
      children: component,
      isStandardDialog: options?.isStandardDialog,
      open: true,
      options: {
        ...options,
        fail: reject,
        innerLayer: layer,
        innerPolicy: policy,
        success: resolve,
      },
    };

    if (!initialized.current) {
      if (priorityQueue.current.data.every((q) => q.children !== component)) {
        priorityQueue.current.push(modal);
      }
      return promise;
    }

    const isTutorialEmpty = layerQueue.current[1].length === 0;
    if (layer === 0 && !isTutorialEmpty) {
      reject('insertfailed');
      return promise;
    }

    const queue = layerQueue.current[layer]!;
    if (queue.some((m) => m.options.innerPolicy === 'exclusive')) {
      reject('insufficientPriority');
      return promise;
    }

    if (policy === 'exclusive') {
      layerQueue.current[layer] = [modal];
    } else {
      if (queue.every((q) => q.children !== component)) {
        queue.push(modal);
      }
    }

    openImpl();
    return promise;
  };

  const openTutorial = (tutorial: TutorialProps, options?: ModalProps) => {
    return openDialog(Noop as React.FC<unknown>, {
      ...options,
      layer: 'tutorial',
      stepsConfig: tutorial,
    });
  };

  const initLayers = () => {
    while (priorityQueue.current.length) {
      const top = priorityQueue.current.pop()!;
      const queue = layerQueue.current[top.options.innerLayer];
      switch (top.options.innerPolicy) {
        case 'exclusive':
          if (!queue.length) {
            queue.push(top);
          } else {
            top.options.fail?.('insufficientPriority');
          }
          break;
        default:
          if (
            !queue.length ||
            queue[0].options.innerPolicy === top.options.innerPolicy
          ) {
            queue.push(top);
          } else {
            top.options.fail?.('insufficientPriority');
          }
          break;
      }
    }
  };

  const openImpl = () => {
    layerQueue.current.forEach((l, i, array) => {
      if (i === 0 && l.length) {
        setModalConfig(l[0]);
        l[0].options.success?.();
      }

      if (i !== 0 && l.length) {
        const m = l[0];
        if (
          m.options.innerPolicy === 'default' ||
          (m.options.innerPolicy === 'exclusive' && !array[i - 1].length)
        ) {
          setTutorialConfig(m);
          m.options.success?.();
        }
      }
    });
  };

  const queryPriority: (modal: ModalConfig) => ModalPriority = (modal) =>
    modal.options?.priority ?? 1;

  const showBackdrop: () => void = () => {
    openDialog(Noop as React.FC<unknown>, {
      disableClose: true,
      priority: 3,
    });
  };

  const afterClose = (layer: number) => {
    layerQueue.current[layer].shift();
    openImpl();
  };

  const closeDialog = useMemoizedFn(() => {
    modalConfig?.options?.beforeClose?.();
    setModalConfig(DEFAULT_MODAL_CONFIG);
    afterClose(layerToComponent.get('modal') ?? 0);
  });

  const closeTutorial = () => {
    setTutorialConfig(DEFAULT_TUTORIAL_CONFIG);
    afterClose(layerToComponent.get('tutorial') ?? 0);
  };

  const onModalClose = () => {
    if (modalConfig.options?.disableClose) {
      return;
    }

    closeDialog();
  };

  useUpdateEffect(() => {
    onVisibleChange(modalConfig.open);
  }, [modalConfig]);

  return {
    modalConfig,
    onModalClose,
    tutorialConfig,
  };
};
