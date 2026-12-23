import { BETA_FEATURES } from '@components/navigation/navigations';
import { GlobalContext } from '@contexts/global';
import { useDialog } from '@hooks/useDialog';
import { getLocationState } from '@hooks/useNavigate';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { retrieveRoute, ROUTER_MAP } from '@routes/config';
import {
  useLocalForage,
  useLocalForageState,
  useWinRTNetwork,
} from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useRequest } from 'ahooks';
import { noop } from 'es-toolkit/function';
import { useContext, useEffect, useRef } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { useSendSurvey } from './use-send-survey';

const Survey = React.lazy(() => import('./beta-feature-survey'));

const useFetchSurvey = () => {
  const FORSTA_SURVEY = import.meta.env.PUBLIC_BETA_PROGRAM_FORSTA_SURVEY;
  const { t } = useTranslation();

  const { data: survey = null, runAsync: fetchSurvey } = useRequest<
    null | Survey,
    []
  >(
    async () => {
      return {
        formFields: ['ces', 'useful', 'why_useful', 'Finalthoughts'],
        forstaUrl: FORSTA_SURVEY,
        id: '',
        questions: [
          {
            id: '1',
            isRequiredQuestion: true,
            options: new Array(5).fill(0).map((_, i) => ({
              desc:
                i === 0
                  ? t('survey.notEasy')
                  : i === 4
                    ? t('survey.extremelyEasy')
                    : '',
              mark: i.toString(),
              scale: i,
            })),
            order: 1,
            questionType: '5 Scalar',
            title: t('survey.content.osd.scoreTitleOne'),
          },
          {
            id: '2',
            isRequiredQuestion: true,
            options: new Array(5).fill(0).map((_, i) => ({
              desc:
                i === 0
                  ? t('survey.notUseful')
                  : i === 4
                    ? t('survey.extremelyUseful')
                    : '',
              mark: i.toString(),
              scale: i,
            })),
            order: 2,
            questionType: '5 Scalar',
            title: t('survey.content.osd.scoreTitleTwo'),
          },
          {
            answerType: 'Free Text',
            id: '3',
            isRequiredQuestion: true,
            order: 3,
            questionType: 'Text',
            title: t('survey.content.osd.textareaTitleOne'),
          },
          {
            answerType: 'Free Text',
            id: '4',
            isRequiredQuestion: true,
            order: 4,
            questionType: 'Text',
            title: t('survey.content.osd.textareaTitleTwo'),
          },
        ],
        version: 1,
      } satisfies Survey;
    },
    {
      manual: true,
    }
  );
  return {
    fetchSurvey,
    survey,
  };
};

const useRetryFailedBetaSurvey = () => {
  const { getItem, setItem } = useLocalForage();
  const { send } = useSendSurvey();

  useMount(() => {
    const cache:
      | null
      | (SurveyCacheInfo & {
          fill_time?: string;
          questions?: {
            osat: string;
            why_osat: string;
          };
        }) = getItem('[LocalStorageKey] BetaProgramSurvey');

    if (cache && cache.type === 'submitFail' && cache.reason) {
      send(cache.forstaUrl, {
        fillTime: cache.fillTime,
        reason: cache.reason,
        version: cache.version.toString(),
        ...cache.formData,
      })
        .then((success) => {
          const currentCache: SurveyCacheInfo = getItem(
            '[LocalStorageKey] BetaProgramSurvey'
          );
          if (currentCache.id !== cache.id) return;
          setItem('[LocalStorageKey] BetaProgramSurvey', {
            ...currentCache,
            type: success ? 'submitSuccess' : 'submitFail',
          } satisfies SurveyCacheInfo);
        })
        .catch(noop);
    }
  });
};

interface BetaSurveyConfig {
  enable: boolean;
  feature: Record<SubAppName, number>;
}

const BETA_SURVEY_POPUP_TAG_KEY =
  '[LocalStorageKey] BetaFeaturesSurveyPopupTags';

const useShowBetaSurvey = () => {
  const dialog = useDialog();
  const meetDialogCondition = useRef(true);
  const triggerPage = useRef<SurveyReason>('meetExperimentCount');
  const loadedBetaSubApps = useRef<Set<SubAppName>>(new Set());
  const lastTrackedSubApp = useRef<null | SubAppName>(null);
  const { fetchSurvey } = useFetchSurvey();
  const { hyp } = useContext(GlobalContext);
  const { online } = useWinRTNetwork();
  const location = useLocation();
  const [betaLoadInfo, setBetaLoadInfo] = useLocalForageState<
    Record<SubAppName, number>
  >(
    '[LocalStorageKey] BetaFeaturesSurveyInfo',
    {} as Record<SubAppName, number>
  );
  const [betaSurveyPopupTags, setBetaSurveyPopupTags] = useLocalForageState<
    Record<string, boolean>
  >(BETA_SURVEY_POPUP_TAG_KEY, {});
  const betaSurveyConfig: BetaSurveyConfig = (hyp[
    'BetaFeatureSurveyConfig'
  ] as BetaSurveyConfig) || {
    enable: false,
    feature: {},
  };

  const openSurveyDialog = useMemoizedFn((app: SubAppName, survey: Survey) =>
    dialog.openDialog(Survey, {
      childrenProps: {
        app,
        reason: triggerPage.current,
        survey,
      },
      disableClose: true,
      priority: 3,
    })
  );

  const popupSurvey = useMemoizedFn((app: SubAppName, survey: Survey) => {
    openSurveyDialog(app, survey)
      .then(() => {
        setBetaSurveyPopupTags({
          ...(betaSurveyPopupTags ?? {}),
          [app]: true,
        });
      })
      .catch(noop);
  });

  const handleDialogFromSubApp = useMemoizedFn((isOpen: boolean) => {
    if (isOpen) {
      meetDialogCondition.current = false;
    } else {
      meetDialogCondition.current = true;
    }
  });

  const getProtocolSurveyTargetRoute = useMemoizedFn(() => {
    const search = getLocationState()?.search ?? '';
    if (!search) return undefined;
  
    const params = new URLSearchParams(search);
    if (params.get('action') !== 'showsurvey') return undefined;
    return retrieveRoute(location.pathname);
  });

  const checkBetaFeatureSurvey = useMemoizedFn(async (app: SubAppName) => {
    if (app === getProtocolSurveyTargetRoute()?.subApp) return;
    if (!online) return;
    if (betaSurveyPopupTags?.[app]) return;
    const survey = await fetchSurvey();
    if (!survey) return;
    if (!meetDialogCondition.current) return;
    popupSurvey(app, survey);
  });

  const handleSubAppLoaded = useMemoizedFn((name: SubAppName) => {
    if (
      !betaLoadInfo ||
      !betaSurveyConfig ||
      !betaSurveyConfig.enable ||
      !betaSurveyConfig['feature'][name]
    ) {
      return;
    }
    const loadCount = (betaLoadInfo[name] ?? 0) + 1;
    if (loadCount >= betaSurveyConfig['feature'][name]) {
      checkBetaFeatureSurvey(name);
    }
    setBetaLoadInfo({
      ...betaLoadInfo,
      [name]: loadCount,
    });
  });

  const isBetaFeatureSubApp = useMemoizedFn((name: SubAppName) => {
    return BETA_FEATURES.some(
      (feature) => ROUTER_MAP[feature.id]?.subApp === name
    );
  });

  const handleSubAppFirstLoaded = useMemoizedFn((name: SubAppName) => {
    if (!isBetaFeatureSubApp(name)) {
      return;
    }
    loadedBetaSubApps.current.add(name);
    lastTrackedSubApp.current = name;
    handleSubAppLoaded(name);
  });

  useMount(() => {
    container.addReceiver((appMessage: AppMessage) => {
      switch (appMessage.messageType) {
        case 'isLoaded':
          handleSubAppFirstLoaded(appMessage.appName as SubAppName);
          break;

        case 'shadowMenuForModal':
          handleDialogFromSubApp(
            (
              appMessage.payload as {
                isShadowMenu: boolean;
              }
            ).isShadowMenu
          );
          break;
      }
    });
  });

  useEffect(() => {
    const currentSubApp = retrieveRoute(location.pathname)?.subApp;
    if (!currentSubApp) {
      lastTrackedSubApp.current = null;
      return;
    }
    if (!loadedBetaSubApps.current.has(currentSubApp)) return;
    if (lastTrackedSubApp.current === currentSubApp) return;
    lastTrackedSubApp.current = currentSubApp;
    handleSubAppLoaded(currentSubApp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    const route = getProtocolSurveyTargetRoute();
    if (!route || !route.subApp) return;
    fetchSurvey().then((survey) => {
      if (!survey) return;
      openSurveyDialog(route.subApp as SubAppName, survey).catch(noop);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);
};

export { useRetryFailedBetaSurvey, useShowBetaSurvey };
