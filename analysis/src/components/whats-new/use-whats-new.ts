import { GlobalContext } from '@contexts/global';
import { useAppVersion } from '@hooks/useAppVersion';
import { useDialog } from '@hooks/useDialog';
import { useLogger } from '@hooks/useLogger';
import { useZYMachine } from '@hooks/useZYMachine';
import BugReportIcon from '@mui/icons-material/BugReport';
import BuildIcon from '@mui/icons-material/Build';
import StarOutlineOutlinedIcon from '@mui/icons-material/StarOutlineOutlined';
import {
  getAutoLaunchStatus,
  setAutoLaunchStatus,
  setRegistryValue,
} from '@vantage/core-bridge';
import {
  StorageContext,
  useLanguages,
  useSanitizeHtml,
} from '@vantage/core-hooks';
import { useMount, useRequest } from 'ahooks';
import axios, { AxiosRequestConfig } from 'axios';
import { useContext, useState } from 'react';

import {
  useItemLoadStatus,
  useSendAppEvent,
} from '../app-event/use-send-app-event';

interface Content {
  contentDetails: ContentDetail[];
  description: string;
  title: string;
}

interface ContentDetail {
  features: string[];
  icon: React.ElementType;
  title: string;
}

type Operator = '<' | '<=' | '=' | '>' | '>=';

const useFetch = <V, H>() => {
  const { info } = useLogger();
  const fetch = ({
    errorHanlder,
    handler,
    options,
    url,
    validator,
  }: {
    errorHanlder: (err: Error) => H | void;
    handler: (props: V) => H | Promise<H>;
    options?: AxiosRequestConfig<V>;
    url: string;
    validator: (props: any) => Promise<V>;
  }) => {
    return axios
      .get(url, options)
      .then(validator)
      .then(handler)
      .catch((err) => {
        info(err);
        errorHanlder(err);
      });
  };

  const { runAsync } = useRequest(fetch, { manual: true });

  return { runAsync };
};

export const useWhatsNewChecking = () => {
  const { appVersion, initialVersion, strictEqual } = useAppVersion();
  const { hyp } = useContext(GlobalContext);
  const { isZYMachine } = useZYMachine();
  const { items } = useContext(StorageContext);
  const shownVersions =
    (items.get('[LocalStorageKey] WhatsNewVersion') as string[]) ?? [];
  const defaultData = { dir: null, show: false };
  const { runAsync } = useFetch<
    { dep: { o: Operator; v: string }; dir: string },
    { dir: null | string; show: boolean }
  >();

  const validator = async ({
    data,
  }: {
    data: { dependency: string; directory: string };
  }) => {
    const { dependency, directory } = data;
    const dep =
      dependency
        .replace(/\s/g, '')
        .match(/^([<>]=|[<>=])((0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*))$/) ??
      '';
    const dir = directory.match(/^\d{4}(.\d+){0,2}$/)?.[0] ?? '';
    if (!dep || !dir) {
      throw Error('Invalid meta.json');
    }
    const [, o, v] = dep;
    return {
      dep: { o, v } as { o: Operator; v: string },
      dir,
    };
  };

  const handler = ({
    dep,
    dir,
  }: {
    dep: { o: Operator; v: string };
    dir: string;
  }) => {
    const { o, v } = dep;
    const normalize = (version: string) => {
      const weighted = [100000, 1000, 100, 1];
      const getSemver = (version: string) => {
        const [major, minor, patch] = version.split('.');
        if (major.length === 4) {
          return [major.slice(0, 2), major.slice(2), minor, patch];
        }
        if (major === '23') {
          return [major, minor, '1', patch];
        }
        return [major, patch.slice(0, -2), '1', patch.slice(-2)];
      };
      return getSemver(version).reduce(
        (result: number, value: string, index: number) =>
          Number(value) * weighted[index] + result,
        0
      );
    };
    const compare: Record<Operator, (a: number, b: number) => boolean> = {
      '<': (a: number, b: number) => a < b,
      '<=': (a: number, b: number) => a <= b,
      '=': (a: number, b: number) => a === b,
      '>': (a: number, b: number) => a > b,
      '>=': (a: number, b: number) => a >= b,
    };
    return !shownVersions.includes(dir) &&
      compare[o](normalize(appVersion), normalize(v))
      ? { dir, show: true }
      : defaultData;
  };

  const errorHanlder = (_err: Error) => defaultData;

  const showWhatsNew = async () => {
    if (
      !hyp['WhatsNew'] ||
      isZYMachine ||
      VantageShellExtension.MsWebviewHelper.getInstance().isInOfflineMode ||
      strictEqual(appVersion, initialVersion)
    )
      return defaultData;
    return runAsync({
      errorHanlder,
      handler,
      options: { headers: { 'cache-control': 'no-cache, no-store' } },
      url: '/v1/web/assets/default/whatsNew/Consumer/meta.json',
      validator,
    });
  };

  return { showWhatsNew };
};

export const useWhatsNew = (dir: string) => {
  const dialog = useDialog();
  const { hyp, info } = useContext(GlobalContext);
  const { items, store } = useContext(StorageContext);
  const { os } = info;
  const [data, setData] = useState<Content | null>(null);
  const { runAsync } = useFetch<Content, Content>();
  const [autoLaunch, setAutoLaunch] = useState({
    show: false,
    status: true,
  });
  const sendAppEvent = useSendAppEvent();

  useItemLoadStatus('d', 'whatsNew');

  const sanitize = useSanitizeHtml();

  const validator = async ({ data }: { data: Content }) => ({
    contentDetails: data.contentDetails.map((item: ContentDetail) => ({
      ...item,
      features: item.features.map(sanitize),
      title: sanitize(item.title),
    })),
    description: sanitize(data.description),
    title: sanitize(data.title),
  });

  const handler = async (data: Content) => {
    const iconsMap = {
      bug: BugReportIcon,
      star: StarOutlineOutlinedIcon,
      wrench: BuildIcon,
    };
    data.contentDetails = data.contentDetails.map((item: ContentDetail) => ({
      ...item,
      icon: iconsMap[item.icon as keyof typeof iconsMap] ?? null,
    }));
    return data;
  };

  const errorHanlder = (_err: Error) => dialog.closeDialog();

  const language = useLanguages(os.locale);
  useMount(() => {
    runAsync({
      errorHanlder,
      handler,
      url: `/v1/web/assets/default/whatsNew/Consumer/${dir}/${language}.json`,
      validator,
    }).then((data) => {
      data && setData(data);
    });
    const key = '[LocalStorageKey] WhatsNewVersion';
    const shownVersions = ((items.get(key) as string[]) ?? []).concat(dir);
    store.setItem(key, shownVersions);

    if (hyp['EnableLaunchVantageWhenStartUp']) {
      getAutoLaunchStatus().then((res) => {
        setAutoLaunch((pre) => ({
          ...pre,
          show: !res?.toggleValue,
        }));
      });
    }
    setRegistryValue(
      'HKEY_CURRENT_USER\\Software\\Lenovo\\VantageService\\AddinData\\LenovoCompanionAppAddin\\AutoLaunch',
      'WhatsNewVersion',
      shownVersions.join(','),
      'String'
    );
  });

  const onAutoLaunchChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAutoLaunch((preAutoLaunch) => ({
      ...preAutoLaunch,
      status: event.target.checked,
    }));
  };

  const closeDialog = () => {
    if (autoLaunch.show) {
      setAutoLaunchStatus(autoLaunch.status);
      sendAppEvent({
        payload: {
          n: 'whatsNewAutoLaunch',
          parent: 'whatsNew',
          v: autoLaunch.status,
        },
        type: 'feature-click',
      });
    }
    dialog.closeDialog();
  };

  return { autoLaunch, closeDialog, data, onAutoLaunchChanged };
};
