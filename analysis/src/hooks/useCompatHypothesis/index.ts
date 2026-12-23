import { GlobalContext } from '@contexts/global';
import { get } from 'es-toolkit/compat';
import { isPlainObject } from 'es-toolkit/predicate';
import { useContext } from 'react';

type NotObject = bigint | boolean | null | number | string | symbol | undefined;

export const useCompatHypothesis: <T extends NotObject>(
  key: string,
  objectPath: string
) => T = <T>(key: string, objectPath: string) => {
  const { hyp } = useContext(GlobalContext);

  if (isPlainObject(hyp[key])) {
    return get(hyp[key], objectPath) as T;
  } else {
    return hyp[key] as T;
  }
};
