import { GlobalContext } from '@contexts/global';
import { TutorialMessageType } from '@contexts/tutorial';
import { useAppVersion } from '@hooks/useAppVersion';
import { useGamingSystem } from '@hooks/useSegment';
import { ROUTER_MAP } from '@root/src/routes/config';
import { useLocalForage } from '@vantage/core-hooks';
import { useEventEmitter } from 'ahooks';
import { useContext, useRef } from 'react';

const useParitalTutorial = () => {
  const { hyp } = useContext(GlobalContext);
  const { isPreGenX } = useGamingSystem();
  const { getItem } = useLocalForage();
  const qira =
    hyp['QiraTutorial'] === true &&
    ROUTER_MAP['LenovoQira'].disabled === false &&
    !getItem('[LocalStorageKey] TutorialQiraState')?.showed;

  if (qira) {
    return {
      isEnabled: () => true,
      page: '/qira',
      storageKey: '[LocalStorageKey] TutorialQiraState' as const,
      tutorialId: 'QiraTutorial' as const,
    };
  }

  return {
    isEnabled: () =>
      isPreGenX
        ? hyp['GamingTutorial'] === true &&
          ROUTER_MAP['Gaming'].disabled === false
        : hyp['MachineFixTutorial'] === true &&
          ROUTER_MAP['MachineFix'].disabled === false,
    page: isPreGenX ? '/gaming' : '/support/machinefix',
    storageKey: `[LocalStorageKey] Tutorial${isPreGenX ? 'Gaming' : 'MachineFix'}State`,
    tutorialId: (isPreGenX
      ? 'GamingTutorial'
      : 'MachineFixTutorial') as PartialTutorialId,
  };
};

export const useTutorialChecking = () => {
  const { hyp } = useContext(GlobalContext);
  const { getItem } = useLocalForage();
  const tutorial = getItem('[LocalStorageKey] TutorialState');
  const paritalTutorial = useParitalTutorial();
  const { appVersion, initialVersion, strictEqual } = useAppVersion();

  const showTutorial = () =>
    hyp['AppTutorial'] === true &&
    tutorial?.showed !== true &&
    strictEqual(appVersion, initialVersion);

  const showPartialTutorial = () =>
    paritalTutorial.isEnabled() &&
    !getItem(paritalTutorial.storageKey)?.showed &&
    (tutorial?.showed ||
      (!tutorial?.showed && !strictEqual(appVersion, initialVersion)));

  return {
    paritalTutorial,
    showPartialTutorial,
    showTutorial,
  };
};

export const useTutorialContext = () => {
  const action = useRef([]);
  const event = useEventEmitter<TutorialMessageType>();

  return { action, event };
};
