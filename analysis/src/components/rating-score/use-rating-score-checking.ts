import { GlobalContext } from '@contexts/global';
import { useLogger } from '@hooks/useLogger';
import { StorageContext, useWinRTNetwork } from '@vantage/core-hooks';
import { toNumber } from 'es-toolkit/compat';
import { useContext } from 'react';

const useRatingScoreChecking = () => {
  const { online } = useWinRTNetwork();
  const { info } = useLogger();
  const { hyp } = useContext(GlobalContext);
  const { items } = useContext(StorageContext);
  const ratingPromptCount =
    (items.get('[LocalStorageKey] RatingPromptCount') as number) ?? 0;
  const ratingLastPromptTime =
    (items.get('[LocalStorageKey] RatingLastPromptTime') as number) ?? 0;
  const ratingConditionMet =
    items.get('[LocalStorageKey] RatingConditionMet') ?? null;

  const canPromptRating = () => {
    if (!online) return false;
    if (!ratingConditionMet) {
      info(`Rating won't show, no key action triggered.`);
      return false;
    }
    if (!hyp['StoreRatingFeature']) {
      info(`Rating won't show, not a target user`);
      return false;
    }

    const daysBetween = toNumber(hyp['StoreRatingDaysBetween']);
    if (isNaN(daysBetween)) return false;
    const promptMaxCount = toNumber(hyp['StoreRatingMaxCount']);
    if (isNaN(promptMaxCount)) return false;
    const currentPromptCount = toNumber(ratingPromptCount);
    if (isNaN(currentPromptCount)) return false;
    if (currentPromptCount >= promptMaxCount) return false;

    if (ratingLastPromptTime) {
      const millionSecGap = Date.now() - ratingLastPromptTime;
      const dayGap = millionSecGap / 1000 / 60 / 60 / 24;
      if (dayGap < daysBetween) {
        info(`Rating won't show, last promt date is ${ratingLastPromptTime}`);
        return false;
      }
    }

    return true;
  };

  const showRatingScore = () => {
    if (canPromptRating()) {
      return true;
    }
    return false;
  };

  return { showRatingScore };
};

export { useRatingScoreChecking };
