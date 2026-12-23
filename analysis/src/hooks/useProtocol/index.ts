import { useSendAppEvent } from '@components/app-event';
import { GlobalContext } from '@contexts/global';
import { ROUTER_MAP } from '@routes/config';
import { useLocalForage } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { trim } from 'es-toolkit/string';
import { useContext } from 'react';

import {
  FEATURE_IDS,
  SEMANTIC_FOR_ACTIVATE,
  SEMANTICS,
  SEMATIC_SECTIONS,
} from './protocols';

const DEFAULT_SCHEMA = 'lenovo-vantage3:';
const LEGACY_SCHEMAS = [
  'lenovo-metro-discovery:',
  'lenovo-metro-companion:',
  'lenovo-companion:',
];

type ProtocolType = 'activate' | 'navigation';

export const useProtocol: () => (search: string) => null | {
  payload: {
    hash: string;
    origin: string;
    pathname: string;
    search: string;
  };
  type: ProtocolType;
} = () => {
  const sendAppEvent = useSendAppEvent();
  const { getItem } = useLocalForage();
  const ran = Boolean(getItem('[LocalStorageKey] initialVersion'));
  const { hyp } = useContext(GlobalContext);

  return useMemoizedFn((search: string) => {
    const finalUrl = new URL(`https://dummy${search}`);
    const { searchParams: outerParams } = finalUrl;
    if (!outerParams.has('protocol')) return null;

    const raw = outerParams.get('protocol')!;
    const base64 = (raw + '===')
      .substring(0, Math.ceil(raw.length / 4) * 4)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const origin = window.atob(base64);

    sendAppEvent({
      payload: {
        hasRun: ran!,
        url: origin,
      },
      type: 'protocol',
    });

    let type: ProtocolType = 'navigation';

    let payload = {
      hash: '',
      origin: '',
      pathname: '',
      search: '',
    };

    try {
      const toLowerUrl = (u: URL) => {
        const result = new URL(u.href.toLowerCase());

        const toLowerKey = (searchParams: URLSearchParams) =>
          Array.from(searchParams.entries())
            .map(([key, value]) => [key.toLowerCase(), value])
            .reduce((search, [key, value]) => `${search}${key}=${value}&`, '?')
            .slice(0, -1);

        result.search = toLowerKey(u.searchParams);
        return result;
      };
      let { hash, pathname, protocol, search, searchParams } = toLowerUrl(
        new URL(origin)
      );

      pathname = trim(pathname);

      const NEED_TRANSLATE: Record<string, () => string> = {
        'hardware-scan-advanced': () =>
          hyp['ExperimentalHardwareScanNewUI'] ? 'hardware-scan-advanced' : '',
        'hardware-scan-history': () =>
          hyp['ExperimentalHardwareScanNewUI'] ? 'hardware-scan-history' : '',
        power: () => {
          if (searchParams.has('batterywidget')) {
            return 'battery-widget';
          }
          return 'power';
        },
      };

      if (protocol === DEFAULT_SCHEMA) {
        if (NEED_TRANSLATE[pathname]) {
          pathname = NEED_TRANSLATE[pathname]();
        }
      } else if (LEGACY_SCHEMAS.includes(protocol)) {
        if (pathname) {
          if (searchParams.has('featureid')) {
            // todo its not a pathname, its a feature id
            pathname =
              FEATURE_IDS[searchParams.get('featureid')!.toLowerCase()];
          }

          if (searchParams.has('section')) {
            pathname =
              SEMATIC_SECTIONS[searchParams.get('section')!.toLowerCase()];
          }
        }
      }

      const isActivate = Boolean(SEMANTIC_FOR_ACTIVATE[pathname]);
      type = isActivate ? 'activate' : 'navigation';
      pathname = isActivate
        ? SEMANTIC_FOR_ACTIVATE[pathname]
        : SEMANTICS[pathname];

      if (pathname) {
        if (pathname.includes('?')) {
          search = search.replace('?', '&');
        }
        const url = new URL(`https://dummy${pathname}${search}${hash}`);

        payload = {
          hash: url.hash,
          origin,
          pathname: url.pathname,
          search: url.search,
        };
      } else {
        payload.pathname = '/';
      }

      if (type === 'navigation') {
        if (
          payload.search.includes('source=iepm') &&
          !ROUTER_MAP['CreatorSettings'].disabled
        ) {
          payload = {
            ...payload,
            hash: '',
            pathname: SEMANTICS['productivity-creator-settings'],
            search: '',
          };
        }
      }
    } catch {}

    return {
      origin,
      payload,
      type,
    };
  });
};
