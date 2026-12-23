import { GlobalContext } from '@contexts/global';
import { useImageToBase64 } from '@hooks/useImageToBase64';
import { evalDeviceFilter } from '@vantage/core-bridge';
import {
  useLocalForage,
  useSanitizeHtml,
  useWinRTNetwork,
} from '@vantage/core-hooks';
import { useAsyncEffect, useCreation } from 'ahooks';
import axios from 'axios';
import { groupBy } from 'es-toolkit/array';
import { mapValues, pick } from 'es-toolkit/object';
import { isString } from 'es-toolkit/predicate';
import { trim } from 'es-toolkit/string';
import { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type CMSResponse, useCMS } from '.';

export type FeatureName = 'LIA' | 'LSL' | 'promotion';

const LEGACY_POSITION_MAP: Record<string, FeatureName> = {
  'position-A': 'promotion',
  'position-B': 'LIA',
  'position-C': 'LSL',
};

export type FeatureContent = Pick<
  CMSResponse,
  'action' | 'actionLink' | 'actionType' | 'displayStartDate'
> & {
  description: string;
  featureImage: string;
  id: string;
  position: FeatureName;
  priority: number;
  title: string;
};

const getDateTime = (time?: string) => {
  if (!time || !isString(time)) return -1;
  return new Date(time.replace(/\./g, '/')).getTime();
};

const filterFeatureContent = async (res: CMSResponse[]) => {
  const filterResult = await Promise.all(
    res.map((i) =>
      i.filters ? evalDeviceFilter(i.filters).catch(() => false) : true
    )
  ).catch(() => []);

  const arr = res
    .map((i) =>
      pick(i, [
        'id',
        'title',
        'description',
        'featureImage',
        'actionType',
        'action',
        'actionLink',
        'priority',
        'displayStartDate',
        'expirationDate',
        'revision',
        'position',
      ])
    )
    .map((i) => ({
      ...i,
      position: LEGACY_POSITION_MAP[i.position] || i.position,
      priority: Number(i.priority?.slice(1)),
    }))
    .filter((i) => Boolean(trim(String(i.featureImage))))
    .filter((i) => Boolean(i.title) && Boolean(i.description))
    .filter((_, index) => filterResult[index])
    .filter((i) => getDateTime(i.displayStartDate) <= Date.now())
    .filter(
      (i) => !i.expirationDate || getDateTime(i.expirationDate) >= Date.now()
    )
    .sort(
      (a, b) =>
        a.priority - b.priority ||
        getDateTime(b.displayStartDate) - getDateTime(a.displayStartDate)
    ) as FeatureContent[];
  return arr;
};

const useFeatureContent = ({ page }: { page: string }) => {
  const { t } = useTranslation();
  const { info } = useContext(GlobalContext);
  const { hw, os } = info;
  const { online } = useWinRTNetwork();
  const sanitize = useSanitizeHtml();
  const imageToBase64 = useImageToBase64();
  const { getItem } = useLocalForage();
  const url = useCreation(() => {
    const params = {
      Brand: hw.brand,
      GEO: os.country,
      Lang: os.locale,
      OEM: hw.manufacturer,
      OS: 'Windows',
      Page: page,
      Segment: 'Consumer',
    };
    const queryString = new URLSearchParams(params).toString();
    return new URL(`/api/v1/features?${queryString}`, window.location.origin);
  }, []);

  const DEFAULT_FEATURE_CONTENTS: Record<FeatureName, FeatureContent[]> = {
    LIA: [
      {
        action: 'Get Started',
        actionLink: '',
        actionType: 'Internal',
        description: t('identity.content.desc'),
        featureImage: new URL(
          '../../images/identity-card-illustration.webp',
          import.meta.url
        ).href,
        id: 'default',
        position: 'LIA',
        priority: 0,
        title: t('identity.header.title'),
      },
    ],
    LSL: [
      {
        action: 'Get Started',
        actionLink: '',
        actionType: 'Internal',
        description: t('smartLock.content.desc'),
        featureImage: new URL(
          '../../images/lock-illustration.webp',
          import.meta.url
        ).href,
        id: 'default',
        position: 'LSL',
        priority: 0,
        title: t('smartLock.header.title'),
      },
    ],
    promotion: [
      {
        action: t('learnMoreSentenceCase'),
        actionLink:
          'lenovo-vantage3:support?action=upgradewarranty&src=COMPANIONCONTENT&cid=all:apps:amh7gs&coupon=REMOTE10',
        actionType: 'Protocol',
        description: t('promotion.desc'),
        featureImage: new URL(
          '../../images/premium-care-banner.webp',
          import.meta.url
        ).href,
        id: 'default',
        position: 'promotion',
        priority: 0,
        title: t('promotion.title'),
      },
    ],
  };

  const [contents, setContents] = useState<
    Record<FeatureName, FeatureContent[] | null>
  >(() => mapValues(DEFAULT_FEATURE_CONTENTS, () => null));

  const cacheKey = useRef(`CMS_FEATURE_${window.btoa(url.search)}`);

  const request = () => {
    return axios
      .get(url.toString(), {
        validateStatus: function (status) {
          return status === 200;
        },
      })
      .then(({ data }: { data: { Results: Record<string, any>[] } }) => {
        return data.Results.map((item) => {
          item.Title = sanitize(item.Title);
          item.Description = sanitize(item.Description);
          Object.keys(item).forEach((key) => {
            const newKey = key.charAt(0).toLowerCase() + key.slice(1);
            item[newKey] = item[key];
            delete item[key];
          });
          return item;
        });
      })
      .then(async (data) => {
        const imageBase64 = await Promise.all(
          data.map((i) =>
            i.featureImage ? imageToBase64(i.featureImage).catch(() => '') : ''
          )
        );
        return data.map((i, index) => ({
          ...i,
          featureImage: imageBase64[index],
        })) as CMSResponse[];
      });
  };

  const { data, run } = useCMS({
    cacheKey: cacheKey.current,
    request,
  });

  useAsyncEffect(async () => {
    let raw = data;
    let result = { ...DEFAULT_FEATURE_CONTENTS };
    if (!raw) {
      raw = getItem(cacheKey.current);
    }
    if (raw) {
      const items = await filterFeatureContent(raw);
      const remoteContents = groupBy(items, (item) => item.position) as Record<
        FeatureName,
        FeatureContent[]
      >;
      result = mapValues(remoteContents, (content) => content);
    }

    setContents({
      ...DEFAULT_FEATURE_CONTENTS,
      ...result,
    });
  }, [data, getItem, cacheKey]);

  useEffect(() => {
    if (online) {
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    contents,
  };
};

export { useFeatureContent };
