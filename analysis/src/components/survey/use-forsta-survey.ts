import { showWelcomeSession } from '@components/layout/use-layout';
import { GlobalContext } from '@contexts/global';
import { useDialog } from '@hooks/useDialog';
import { useLogger } from '@hooks/useLogger';
import { usePageDuration } from '@hooks/usePageDuration';
import { AppMessage } from '@lenovo/micro-frontends-iframe/common/app-message';
import { containerAppService as container } from '@lenovo/micro-frontends-iframe/container-app/container-app.service';
import { evalDeviceFilter } from '@vantage/core-bridge';
import { useLocalForage, useSanitizeUrl } from '@vantage/core-hooks';
import { useMemoizedFn, useMount, useRequest } from 'ahooks';
import axios from 'axios';
import dayjs from 'dayjs';
import { orderBy, sortBy } from 'es-toolkit/array';
import { compact } from 'es-toolkit/compat';
import { noop } from 'es-toolkit/function';
import { useContext, useRef } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useSendSurvey } from './use-send-survey';

const Survey = React.lazy(() => import('./survey'));

export const useIsNewSurvey = () => {
  return (cache: SurveyCacheInfo, survey: Survey) => {
    return survey.version > cache.version;
  };
};

const useFetchSurvey = () => {
  const FORSTA_SURVEY = import.meta.env.PUBLIC_FORSTA_SURVEY;
  const { hyp, info } = useContext(GlobalContext);
  const logger = useLogger();
  const sanitizeUrl = useSanitizeUrl();
  const { t } = useTranslation();

  const { data: survey = null, runAsync: fetchSurvey } = useRequest<
    null | Survey,
    []
  >(
    async () => {
      if (!hyp['ForstaSurveyEnableCMS']) {
        return {
          formFields: ['osat', 'why_osat'],
          forstaUrl: FORSTA_SURVEY,
          id: '',
          questions: [
            {
              id: '1',
              isRequiredQuestion: true,
              options: new Array(11).fill(0).map((_, i) => ({
                desc:
                  i === 0
                    ? t('survey.dissatisfied')
                    : i === 10
                      ? t('survey.satisfied')
                      : '',
                mark: i.toString(),
                scale: i,
              })),
              order: 1,
              questionType: '11 Scalar',
              title: t('survey.content.scoreTitle'),
            },
            {
              answerType: 'Free Text',
              id: '2',
              isRequiredQuestion: true,
              order: 2,
              questionType: 'Text',
              title: t('survey.content.textareaTitle'),
            },
          ],
          version: 1,
        } satisfies Survey;
      }
      return axios
        .get(
          sanitizeUrl(
            `/api/v1/feedback?${new URLSearchParams({
              getall: 'true',
              lang: info.os.locale,
            }).toString()}`
          )
        )
        .then(
          (res: {
            data: {
              Results: SurveyResponse[];
            };
          }) => {
            const now = dayjs();
            const results = res.data.Results.filter((item) => {
              const start = dayjs(item.DisplayStartDate + 'Z', 'MM/DD/YYYYZ');
              const end = dayjs(item.DisplayEndDate + 'Z', 'MM/DD/YYYYZ').add(
                1,
                'day'
              );

              const quetionSupported = !item.Questions.some(
                (q) => !['11 Scalar', 'Text'].includes(q.QuestionType)
              );

              return (
                now.isAfter(start) &&
                now.isBefore(end) &&
                item.Questions.length > 0 &&
                quetionSupported
              );
            });
            return Promise.all(
              results.map((item) =>
                item.Filters
                  ? evalDeviceFilter(item.Filters)
                      .then((result) => (result ? item : null))
                      .catch(noop)
                  : item
              )
            ).then(compact) as Promise<SurveyResponse[]>;
          }
        )
        .then((results: SurveyResponse[]) => {
          if (results.length === 0) return null;

          let surveyResponse: null | SurveyResponse = null;
          const forstaSurveyPrefer = hyp['ForstaSurveyPrefer'] as
            | number
            | undefined;
          if (forstaSurveyPrefer) {
            surveyResponse =
              results.find(
                (item) => Number(item.Version) === forstaSurveyPrefer
              ) ?? null;
          } else {
            surveyResponse = orderBy(
              results,
              [(item) => Number(item.Version)],
              ['asc']
            )[(hyp['ForstaSurveyTarget'] as number) ?? 0];
          }

          if (!surveyResponse) return null;

          surveyResponse.Questions = sortBy(surveyResponse.Questions, [
            'Order',
          ]);

          const formFields = surveyResponse.Questions.map((q) =>
            q.QuestionId ? q.QuestionId : q.Title.split('||')[1]
          );

          return {
            formFields,
            forstaUrl: surveyResponse.FostaUrl,
            id: surveyResponse.Id,
            questions: surveyResponse.Questions.map((question) => ({
              answerType: question.AnswerType,
              id: question.Id,
              isRequiredQuestion: question.IsRequiredQuestion,
              options: question.Text.map((item) => ({
                ...item,
                scale: Number(item.scale),
              })),
              order: question.Order,
              questionType: question.QuestionType,
              title: question.Title.split('||')[0],
            })),
            version: Number(surveyResponse.Version),
          } satisfies Survey;
        })
        .catch((err) => {
          logger.error(err);
          return null;
        });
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

const useRetryFailedSurvey = () => {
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
        }) = getItem('[LocalStorageKey] Survey');

    if (cache && cache.type === 'submitFail' && cache.reason) {
      send(cache.forstaUrl, {
        fillTime: cache.fillTime,
        reason: cache.reason,
        version: cache.version.toString(),
        ...cache.formData,
      })
        .then((success) => {
          const currentCache: SurveyCacheInfo = getItem(
            '[LocalStorageKey] Survey'
          );
          if (currentCache.id !== cache.id) return;
          setItem('[LocalStorageKey] Survey', {
            ...currentCache,
            type: success ? 'submitSuccess' : 'submitFail',
          } satisfies SurveyCacheInfo);
        })
        .catch(noop);
    }
  });
};

const useShowSurvey = () => {
  const { hyp } = useContext(GlobalContext);
  const dialog = useDialog();
  const { getItem } = useLocalForage();
  const meetBasicRule = useRef(false);
  const meetDuration = useRef(false);
  const meetDialogCondition = useRef(true);
  const triggerPage = useRef<SurveyReason>('stayinDashboard');
  const isNewSurvey = useIsNewSurvey();
  const { fetchSurvey, survey } = useFetchSurvey();

  const popupSurvey = useMemoizedFn(() => {
    dialog
      .openDialog(Survey, {
        childrenProps: {
          reason: triggerPage.current,
          survey,
        },
        disableClose: true,
        priority: 3,
      })
      .then(() => {
        meetBasicRule.current = false;
        stopMonitor();
      })
      .catch(() => {
        stopMonitor();
        setTimeout(() => {
          startMonitor();
        }, 0);
      });
  });

  const durationCB = useMemoizedFn(({ currentPage }) => {
    meetDuration.current = true;
    triggerPage.current =
      currentPage === 'DeviceSettings' ? 'stayinSettings' : 'stayinDashboard';
    if (meetDialogCondition.current && meetBasicRule.current) {
      popupSurvey();
    }
  });

  const { startMonitor, stopMonitor } = usePageDuration({
    cb: durationCB,
    duration: 20 * 1000,
    monitorPage: ['Home', 'DeviceSettings'],
  });

  const checkBasicRules = useMemoizedFn((survey: Survey) => {
    const isSameDay = (time: number | undefined) => {
      if (typeof time !== 'number') {
        return false;
      }
      return dayjs(time).isSame(Date.now(), 'day');
    };

    const cache: null | SurveyCacheInfo = getItem('[LocalStorageKey] Survey');
    const launchInfo = getItem('LaunchInfo');
    const launchCount = launchInfo?.launchCount ?? 1;
    const forstaSurveyConditions =
      'ForstaSurveyConditions' in hyp
        ? (hyp['ForstaSurveyConditions'] as { leastLaunchCount: number })
        : { leastLaunchCount: 4 };
    const leastLaunchCount = forstaSurveyConditions.leastLaunchCount;
    if (!hyp['ForstaSurvey']) {
      return false;
    }

    if (showWelcomeSession) {
      return false;
    }

    if (isSameDay(getItem('[LocalStorageKey] RatingLastPromptTime'))) {
      return false;
    }
    if (!cache && launchCount < leastLaunchCount) {
      return false;
    }

    if (cache) {
      const isNew = isNewSurvey(cache, survey);
      const isSubmited = cache.type !== 'dismiss';

      if (!isSubmited) {
        if (cache.dismissCount < 2 && isSameDay(cache.lastDismissTime)) {
          return false;
        }
        if (
          cache.dismissCount >= 2 &&
          typeof cache.lastDismissTime === 'number' &&
          dayjs().diff(cache.lastDismissTime, 'day') <= 30
        ) {
          return false;
        }
      } else if (isNew) {
        if (
          cache.fillTime &&
          dayjs().diff(Number(cache.fillTime) * 1000, 'day') <= 30
        ) {
          return false;
        }
      } else if (!isNew) {
        return false;
      }
    }

    return true;
  });

  const handleDialogFromSubApp = useMemoizedFn((isOpen: boolean) => {
    if (isOpen) {
      meetDialogCondition.current = false;
    } else {
      meetDialogCondition.current = true;
      if (meetDuration.current && meetBasicRule.current) {
        popupSurvey();
      }
    }
  });

  const checkSurvey = useMemoizedFn(async () => {
    const survey = await fetchSurvey();

    if (!survey) return;

    meetBasicRule.current = checkBasicRules(survey);
    if (meetBasicRule.current) {
      startMonitor();
      container.addReceiver((appMessage: AppMessage) => {
        if (appMessage.messageType === 'shadowMenuForModal') {
          handleDialogFromSubApp(
            (
              appMessage.payload as {
                isShadowMenu: boolean;
              }
            ).isShadowMenu
          );
        }
      });
    }
  });

  return { checkSurvey };
};

export { useRetryFailedSurvey, useShowSurvey };
