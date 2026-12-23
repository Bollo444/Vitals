import { useTutorialChecking } from '@components/app-tutorial/use-tutorial';
import { useCheckNotificationState } from '@components/notification-center/use-notification-promotion';
import { Privacy, useShowPrivacyModal } from '@components/privacy';
import {
  SmartMeeting,
  useShowSmartMeetingModal,
} from '@components/smart-meeting';
import {
  useRetryFailedBetaSurvey,
  useShowBetaSurvey,
} from '@components/survey/use-beta-feature-forsta-survey';
import {
  useRetryFailedSurvey,
  useShowSurvey,
} from '@components/survey/use-forsta-survey';
import { GlobalContext } from '@contexts/global';
import { useAICapsListener } from '@hooks/useAICapsListener';
import { useDialog } from '@hooks/useDialog';
import { useDialogs } from '@hooks/useDialogs';
import { useNavigate } from '@hooks/useNavigate';
import {
  useHandleNotificationProtocol,
  useNotificationScheduler,
} from '@hooks/useNotificationCenter';
import { useWelcomeFlag } from '@hooks/useWelcomeFlag';
import { safeJsonParse } from '@vantage/core-bridge';
import {
  StorageContext,
  useLocalForage,
  useLocalForageState,
} from '@vantage/core-hooks';
import { useMount } from 'ahooks';
import { noop } from 'es-toolkit/function';
import React from 'react';
import { useContext } from 'react';

import { useRatingScoreChecking } from '../rating-score/use-rating-score-checking';
import { WelcomeState } from '../welcome';
import { useWhatsNewChecking } from '../whats-new/use-whats-new';

const Welcome = React.lazy(() => import('../welcome/welcome'));
const RatingScore = React.lazy(() => import('../rating-score/rating-score'));
const WhatsNew = React.lazy(() => import('../whats-new/whats-new'));
const NotificationPromotion = React.lazy(
  () => import('../notification-center-legacy/notification-promotion')
);

export let showWelcomeSession = false;

export const useLayout = () => {
  const [welcome] = useLocalForageState<WelcomeState>(
    '[LocalStorageKey] WelcomeState',
    { showed: false }
  );
  const { items, store } = useContext(StorageContext);
  const { showRatingScore } = useRatingScoreChecking();
  const { showWhatsNew } = useWhatsNewChecking();
  const { show: showNotificationPromotion } = useCheckNotificationState();
  const { paritalTutorial, showPartialTutorial, showTutorial } =
    useTutorialChecking();

  const { show: showPrivacy } = useShowPrivacyModal();
  const {
    canPromote,
    canShow: canShowSmartMeeting,
    promote: smartMeetingPromotion,
  } = useShowSmartMeetingModal();
  const { setItem } = useLocalForage();
  const { hyp } = useContext(GlobalContext);
  const { updateFlag } = useWelcomeFlag();
  const { checkSurvey } = useShowSurvey();
  useShowBetaSurvey();
  useRetryFailedBetaSurvey();
  useRetryFailedSurvey();
  useAICapsListener();
  const dialog = useDialog();
  const { open } = useDialogs();
  const navigate = useNavigate();
  useNotificationScheduler();
  useHandleNotificationProtocol();

  useMount(() => {
    const readStateFromDisk = async () => {
      let content = '';
      try {
        const fileObj =
          await Windows.Storage.ApplicationData.current.localFolder.getFileAsync(
            'WelcomeStatus.json'
          );

        content = await Windows.Storage.FileIO.readTextAsync(fileObj);
      } catch {
        // ignore
      }

      return safeJsonParse(content, null);
    };

    const showWelcome: () => Promise<boolean> = async () => {
      if (welcome?.showed) {
        return false;
      }
      if (hyp['DisableWelcome']) {
        updateFlag();
        return false;
      }
      const c = await readStateFromDisk();
      return !c?.welcomeTutorial?.isDone;
    };

    Promise.allSettled([showWelcome(), showTutorial()])
      .then((result) => {
        if (result[0].status === 'fulfilled' && result[0].value) {
          dialog
            .openDialog(Welcome, {
              dialogProps: {
                'aria-describedby': 'welcome-dialog-description',
                'aria-labelledby': 'welcome-dialog-title',
              },
              disableClose: true,
              priority: 0,
            })
            .then(() => {
              showWelcomeSession = true;
            })
            .catch(noop);
        }

        if (result[1].status === 'fulfilled' && result[1].value) {
          import('@components/app-tutorial/tutorial-config')
            .then((res) =>
              dialog
                .openTutorial(
                  { highlights: res.config, mode: 'total' },
                  { priority: 0 }
                )
                .then(() => {
                  setItem('[LocalStorageKey] TutorialState', {
                    showed: true,
                  });
                })
                .catch(noop)
            )
            .catch(noop);
          return;
        }
      })
      .then(() =>
        Promise.allSettled([
          showWhatsNew(),
          showRatingScore(),
          showNotificationPromotion(),
        ]).then((values) => {
          if (values[0].status === 'fulfilled' && values[0].value?.show) {
            dialog
              .openDialog(WhatsNew, {
                childrenProps: {
                  dir: values[0].value.dir,
                },
                dialogProps: {
                  'aria-describedby': 'whats-new-description',
                  'aria-labelledby': 'whats-new-title',
                },
                disableClose: true,
                priority: 3,
              })
              .catch(noop);
            return;
          }

          if (values[1].status === 'fulfilled' && values[1].value) {
            dialog
              .openDialog(RatingScore, { disableClose: true, priority: 3 })
              .then(() => {
                store.setItem('[LocalStorageKey] RatingConditionMet', false);
                store.setItem(
                  '[LocalStorageKey] RatingLastPromptTime',
                  Date.now()
                );
                store.setItem(
                  '[LocalStorageKey] RatingPromptCount',
                  (items.get('[LocalStorageKey] RatingPromptCount') || 0) + 1
                );
              })
              .catch(noop);
            return;
          }

          checkSurvey();

          if (values[2].status === 'fulfilled' && values[2].value) {
            dialog
              .openDialog(NotificationPromotion, {
                disableClose: true,
                priority: 3,
              })
              .catch(noop);
          }
        })
      )
      .then(() =>
        Promise.allSettled([showPrivacy()]).then((values) => {
          if (values[0].status === 'fulfilled' && values[0].value) {
            open(Privacy, {
              priority: 3,
            });
          }
        })
      )
      .then(() =>
        Promise.allSettled([showPartialTutorial()]).then((values) => {
          if (values[0].status === 'fulfilled' && values[0].value) {
            import('@components/app-tutorial/tutorial-config')
              .then((res) => {
                const [key, config] =
                  res.partialConfig[paritalTutorial.tutorialId];
                const tutorial = {
                  ...config,
                  done: {
                    action: () => navigate(paritalTutorial.page),
                    id: `${config.title}-checkItOutButton`,
                    text: 'checkItOutExclamation',
                  },
                };

                dialog
                  .openTutorial(
                    {
                      highlights: new Map([[key, tutorial]]),
                      mode: 'partial',
                    },
                    { priority: 0 }
                  )
                  .then(() => {
                    setItem(paritalTutorial.storageKey, {
                      showed: true,
                    });
                  })
                  .catch(noop);
              })
              .catch(noop);
          }
        })
      )
      .then(() => {
        Promise.allSettled([canShowSmartMeeting(), canPromote()]).then(
          (values) => {
            if (
              values[0].status === 'fulfilled' &&
              values[1].status === 'fulfilled'
            ) {
              if (values[0].value) {
                dialog.openDialog(SmartMeeting, { priority: 3 });
              }
              if (values[1].value) {
                smartMeetingPromotion();
              }
            }
          }
        );
      });
  });
};
