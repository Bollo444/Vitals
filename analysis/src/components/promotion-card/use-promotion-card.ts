import { GlobalContext } from '@contexts/global';
import { type CMSActionType } from '@hooks/useCMS';
import {
  FeatureContent,
  useFeatureContent,
} from '@hooks/useCMS/use-feature-content';
import { useCompatHypothesis } from '@hooks/useCompatHypothesis';
import DEFAULT_IMAGE from '@images/premium-care-banner.webp';
import { useLauncher } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface PromotionContent {
  actionLink?: string;
  actionName?: string;
  actionType?: CMSActionType;
  description: string;
  id: string;
  image: string;
  title: string;
}

const resolvePromotionImage = (src: string) => {
  return new Promise<string>((resolve) => {
    if (!src || src === DEFAULT_IMAGE) {
      resolve(DEFAULT_IMAGE);
      return;
    }

    const image = new Image();
    image.onload = () => resolve(src);
    image.onerror = () => resolve(DEFAULT_IMAGE);
    image.src = src;
  });
};

export const usePromotion = () => {
  const { info } = useContext(GlobalContext);
  const { hw } = info;
  const { t } = useTranslation();
  const { launchUri, launchVantage } = useLauncher();
  const { hyp } = useContext(GlobalContext);
  const cmsEnabled = useCompatHypothesis('EnableRemoteCMS', 'PromotionCard');

  const PromotionCardSingle = !!hyp['PromotionCardSingle'];

  const autoSwitchConfig = hyp['PromotionAutomaticSwitching'] as
    | undefined
    | { enabled?: boolean; options?: { interval?: number } };
  const autoSwitchEnabled = !!autoSwitchConfig?.enabled;
  const autoSwitchInterval = (autoSwitchConfig?.options?.interval ?? 4) * 1000;

  const {
    contents: { promotion: contentResponse },
  } = useFeatureContent({ page: 'consumer-dashboard' });

  const firstContentResponse = useMemo(() => {
    if (!Array.isArray(contentResponse) || contentResponse.length === 0) {
      return null;
    }
    return PromotionCardSingle ? [contentResponse[0]] : contentResponse;
  }, [contentResponse, PromotionCardSingle]);

  const [content, setContent] = useState<PromotionContent[]>([
    {
      actionName: '',
      description: '',
      id: 'default',
      image: DEFAULT_IMAGE,
      title: '',
    },
  ]);

  const mappedContent = useMemo<PromotionContent[]>(() => {
    if (!cmsEnabled) {
      return [
        {
          actionName: t('learnMoreSentenceCase'),
          description: t('promotion.desc'),
          id: 'default',
          image: DEFAULT_IMAGE,
          title: t('promotion.title'),
        },
      ];
    }
    if (!firstContentResponse) {
      return [
        {
          actionName: '',
          description: '',
          id: 'default',
          image: DEFAULT_IMAGE,
          title: '',
        },
      ];
    } else {
      return firstContentResponse.map((i: FeatureContent) => ({
        actionLink: i.actionLink,
        actionName: i.action,
        actionType: i.actionType,
        description: i.description,
        id: i.id,
        image: i.featureImage || DEFAULT_IMAGE,
        title: i.title || '',
      }));
    }
  }, [firstContentResponse]);

  useEffect(() => {
    let cancelled = false;

    const syncContent = async () => {
      const resolvedContent = await Promise.all(
        mappedContent.map(async (item) => ({
          ...item,
          image: await resolvePromotionImage(item.image),
        }))
      );

      if (!cancelled) {
        setContent(resolvedContent);
      }
    };

    syncContent();

    return () => {
      cancelled = true;
    };
  }, [mappedContent]);

  const onAction = useMemoizedFn((item: PromotionContent) => {
    let link = item.actionLink;
    if (!link) return;
    if (hw.serialnumber) {
      link = link.replace(/\[SerialNumber\]/gi, hw.serialnumber);
    }
    if (
      item.actionType?.toLowerCase() === 'protocol' &&
      link.toLowerCase().startsWith('lenovo-vantage3:')
    ) {
      launchVantage(link);
    } else {
      launchUri(link);
    }
  });

  return {
    autoSwitchEnabled,
    autoSwitchInterval,
    content,
    onAction,
  };
};
