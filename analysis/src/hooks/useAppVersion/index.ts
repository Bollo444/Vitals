import { StorageContext } from '@vantage/core-hooks';
import { useContext } from 'react';

const useParseVersion = () => {
  return (version: string) => {
    const parts = version.split('.') as [string, string, string];
    const patch = parts[2].padStart(4, '0');
    return [
      Number(parts[0]),
      Number(parts[1]),
      Number(patch.slice(0, 2)),
      Number(patch.slice(2)),
    ] as [number, number, number, number];
  };
};

export const useAppVersion = () => {
  const parseVersion = useParseVersion();

  const { items } = useContext(StorageContext);
  const appVersion = import.meta.env.PUBLIC_APP_VERSION;
  const initialVersion = items.get('[LocalStorageKey] initialVersion');

  return {
    appVersion,
    initialVersion,
    strictEqual: (version1: string, version2: string) =>
      !parseVersion(version1).find((v, i) => v !== parseVersion(version2)[i]),
  };
};
