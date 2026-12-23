import type { Remote } from '@module-federation/runtime-core/types';

import { DialogContext } from '@contexts/dialog';
import { GlobalContext } from '@contexts/global';
import * as EmotionReact from '@emotion/react';
import {
  createInstance,
  type ModuleFederation,
} from '@module-federation/enhanced/runtime';
import { useCachedRequest } from '@vantage/core-hooks';
import { isEmpty } from 'es-toolkit/compat';
import { mapValues } from 'es-toolkit/object';
import i18next from 'i18next';
import React from 'react';
import ReactDom from 'react-dom';
import * as reactI18next from 'react-i18next';
import * as reactRouter from 'react-router';

import { dependencies } from '../../package.json';

type ModuleCaps = Record<string, Record<string, boolean>>;

let mf: ModuleFederation | null = null;
export interface Meta {
  exposes: ModuleCaps;
  name: string;
  version: string;
}

const registerShared = (): void => {
  if (!mf) {
    return;
  }

  const sharedLibsConfig = (
    [
      ['@emotion/react', EmotionReact, dependencies['@emotion/react']],
      ['i18next', i18next, dependencies['i18next']],
      ['react', React, React.version],
      ['react-dom', ReactDom, ReactDom.version],
      ['react-i18next', reactI18next, dependencies['react-i18next']],
      ['react-router', reactRouter, dependencies['react-router']],
    ] satisfies [string, unknown, string][]
  ).reduce(
    (acc, [name, lib, version]) => {
      acc[name] = {
        lib: () => lib,
        shareConfig: {
          requiredVersion: version,
          singleton: true,
        },
        version: version,
      };
      return acc;
    },
    {} as Record<
      string,
      {
        lib: () => unknown;
        shareConfig: { requiredVersion: string; singleton: boolean };
        version: string;
      }
    >
  );
  mf.registerShared(sharedLibsConfig);
};

const shareContexts = async (meta: Meta): Promise<void> => {
  if (!mf || !meta) {
    return;
  }

  const module = (await mf
    .loadRemote(`${meta.name}/shared-contexts`)
    .catch(() => null)) as null | {
    setSharedContext: (ctx: {
      DialogContext: typeof DialogContext;
      GlobalContext: typeof GlobalContext;
    }) => void;
  };

  if (module && module.setSharedContext) {
    module.setSharedContext({
      DialogContext,
      GlobalContext,
    });
  }
};

const loadMeta = async (settings: {
  caps: ModuleCaps;
  name: string;
}): Promise<Meta | null> => {
  if (!mf || !settings) {
    return null;
  }

  const { caps, name } = settings;
  const metaInfoRes = (await mf
    .loadRemote(`${name}/meta`)
    .catch(() => null)) as null | {
    default: {
      exposes: ModuleCaps;
      version: string;
    };
  };

  if (metaInfoRes && metaInfoRes.default.exposes) {
    return {
      ...metaInfoRes.default,
      exposes: mapValues(metaInfoRes.default.exposes, (module, key) =>
        mapValues(
          module,
          (_s, moduleKey) => (caps[key] && caps[key][moduleKey]) ?? false
        )
      ),
      name,
      version: metaInfoRes.default.version,
    };
  } else {
    return null;
  }
};

interface MfSettings {
  flagsSettings: null | {
    caps: ModuleCaps;
    name: string;
  };
  remotes: Remote[];
}
let meta: Meta | null = null;
const getMeta = async (settings: MfSettings): Promise<Meta> => {
  const defaultMeta = {
    exposes: {},
    name: '',
    version: '',
  };
  const { flagsSettings, remotes } = settings;
  if (isEmpty(remotes)) {
    return defaultMeta;
  }
  mf = createInstance({
    name: 'consumer',
    remotes,
  });
  registerShared();

  if (flagsSettings) {
    const meta = await loadMeta(flagsSettings);
    return meta ?? defaultMeta;
  } else {
    return defaultMeta;
  }
};

const loadSlot = async (module: string, slot: string): Promise<unknown> => {
  if (!mf || !meta) {
    return null;
  }

  return mf.loadRemote(`${meta.name}/${module}/${slot}`);
};

export const createMfHost = async (settings: MfSettings) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [newMeta] = await useCachedRequest(getMeta(settings), {
    cacheKey: 'GetMfMeta',
  });
  meta = newMeta;
  shareContexts(meta);

  return {
    loadSlot,
    meta,
  };
};
