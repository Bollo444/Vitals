import type { Breakpoint } from '@vantage/ampersand-ui';

import { BatteryCard } from '@components/battery-card';
import { CPUCard } from '@components/cpu-card';
import { DeviceInfoCard } from '@components/device-info-card';
import { GpuCard } from '@components/gpu-card';
import { IdentityCard } from '@components/identity-card';
import { MemoryCard } from '@components/memory-card';
import { NetworkCard } from '@components/network-card';
import { PromotionCard } from '@components/promotion-card';
import { SmartLockCard } from '@components/smart-lock-card';
import { SmartPerformanceCard } from '@components/smart-performance-card';
import { StorageCard } from '@components/storage-card';
import { SupportCard } from '@components/support-card';
import { WarrantyCard } from '@components/warranty-card';
import { GlobalContext } from '@contexts/global';
import { RouteContext } from '@contexts/route';
import { SummaryInfoContext } from '@contexts/summary-info';
import { useHardwareResource } from '@hooks/useHardwareResource';
import { useSummaryInfo } from '@hooks/useSummaryInfo';
import { useZYMachine } from '@hooks/useZYMachine';
import { ROUTER_MAP } from '@routes/config';
import { useLatest, useMount, useUnmount } from 'ahooks';
import { flatten } from 'es-toolkit/compat';
import React from 'react';
import { useContext, useEffect, useRef, useState } from 'react';

const bps: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];

const STAND_COLS_RANGE: {
  maxCols: Record<Breakpoint, number>;
  minCols: Record<Breakpoint, number>;
} = {
  maxCols: {
    lg: 6,
    md: 12,
    sm: 12,
    xl: 6,
    xs: 12,
    xxl: 6,
  },
  minCols: {
    lg: 6,
    md: 12,
    sm: 12,
    xl: 6,
    xs: 12,
    xxl: 6,
  },
};

const HALF_COLS_RANGE: {
  maxCols: Record<Breakpoint, number>;
  minCols: Record<Breakpoint, number>;
} = {
  maxCols: {
    lg: 6,
    md: 12,
    sm: 12,
    xl: 6,
    xs: 12,
    xxl: 6,
  },
  minCols: {
    lg: 3,
    md: 6,
    sm: 6,
    xl: 3,
    xs: 12,
    xxl: 3,
  },
};

const DEF_COLS: Record<Breakpoint, number> = {
  lg: 0,
  md: 0,
  sm: 0,
  xl: 0,
  xs: 0,
  xxl: 0,
};

const batteryCardItem = {
  component: React.memo(BatteryCard),
  name: 'battery',
  ...HALF_COLS_RANGE,
};
const warrantyCardItem = {
  component: React.memo(WarrantyCard),
  name: 'warranty',
  ...HALF_COLS_RANGE,
};
const supportCardItem = {
  component: React.memo(SupportCard),
  name: 'support',
  ...STAND_COLS_RANGE,
};
const promotionCardItem = {
  component: React.memo(PromotionCard),
  name: 'promotion',
  ...STAND_COLS_RANGE,
};
const smartPerformanceCardItem = {
  component: React.memo(SmartPerformanceCard),
  name: 'smartPerformance',
  ...STAND_COLS_RANGE,
};
const smartLockCardItem = {
  component: React.memo(SmartLockCard),
  name: 'smartLock',
  ...STAND_COLS_RANGE,
};
const identityCardItem = {
  component: React.memo(IdentityCard),
  name: 'identity',
  ...STAND_COLS_RANGE,
};
const networkCardItem = {
  component: React.memo(NetworkCard),
  name: 'network',
  ...STAND_COLS_RANGE,
};
const cpuCardItem = {
  component: React.memo(CPUCard),
  name: 'cpu',
  ...HALF_COLS_RANGE,
};
const gpuCardItem = {
  component: React.memo(GpuCard),
  name: 'gpu',
  ...HALF_COLS_RANGE,
};
const memoryCardItem = {
  component: React.memo(MemoryCard),
  name: 'memory',
  ...HALF_COLS_RANGE,
};
const storageCardItem = {
  component: React.memo(StorageCard),
  name: 'storage',
  ...HALF_COLS_RANGE,
};

const prefixCards = [
  [
    {
      component: React.memo(DeviceInfoCard),
      name: 'deviceInfo',
      ...STAND_COLS_RANGE,
    },
  ],
];
const suffixCards = [
  [smartPerformanceCardItem],
  [smartLockCardItem],
  [identityCardItem],
];

export const useDashboard = () => {
  const { isZYMachine } = useZYMachine();
  const { routes } = useContext(RouteContext);
  const { hyp, info } = useContext(GlobalContext);
  const { hw, os } = info;
  const cn = os.country === 'CN' || isZYMachine;
  const cd = hw.isCDDevice;
  const ve = hyp.VirtualExpert as boolean;

  const deviceHasBattery = ![
    'allinone',
    'desktop',
    'tower',
    'workstation',
  ].includes(hw.enclosureType?.toLowerCase());

  const HWResourceEvents = useHardwareResource();
  const [cardsAvailable, setCardsAvailable] = useState<
    Record<string, { available: boolean; routeId: null | RouteID }>
  >({
    battery: {
      available: window.Windows.System.Power.PowerManager.batteryStatus !== 0,
      routeId: null,
    },
    cpu: {
      available: cn,
      routeId: null,
    },
    deviceInfo: {
      available: !hyp['DisableDeviceCard'],
      routeId: null,
    },
    gpu: {
      available: cn && (hyp.HardwareResourceGpu as boolean),
      routeId: null,
    },
    identity: {
      available: false,
      routeId: 'LenovoIdentityAdvisor',
    },
    memory: {
      available: cn,
      routeId: null,
    },
    network: {
      available: cn && (hyp.HardwareResourceNetwork as boolean),
      routeId: null,
    },
    promotion: {
      available: !(cd || ve || Boolean(hyp['DisablePromotionCard'])),
      routeId: null,
    },
    smartLock: {
      available: false,
      routeId: 'LenovoSmartLock',
    },
    smartPerformance: {
      available: false,
      routeId: 'LenovoSmartPerformance',
    },
    storage: {
      available: cn,
      routeId: null,
    },
    support: {
      available: !(ve || Boolean(hyp['DisableSupportCard'])),
      routeId: null,
    },
    warranty: {
      available: !(
        cd ||
        Boolean(hyp['DisableWarrantyCard']) ||
        Boolean(hyp['DisableWarrantyFeature'])
      ),
      routeId: null,
    },
  });

  const cardsAvailableRef = useLatest(cardsAvailable);
  const [cards, setCards] = useState<
    {
      cols: {
        lg: number;
        md: number;
        sm: number;
        xl: number;
        xxl: number;
      };
      component: React.FC;
      name: string;
    }[]
  >([]);

  const [cardsStyle, setCardsStyle] = useState<Record<string, object>>({});

  const cardConfig = useRef(
    !cn
      ? [
          ...prefixCards,
          [batteryCardItem, warrantyCardItem],
          [supportCardItem],
          [promotionCardItem],
          ...suffixCards,
        ]
      : [
          ...prefixCards,
          [networkCardItem],
          deviceHasBattery
            ? [cpuCardItem, storageCardItem, memoryCardItem, batteryCardItem]
            : [cpuCardItem, gpuCardItem, memoryCardItem, storageCardItem],
          ...suffixCards,
        ]
  ) as React.MutableRefObject<
    {
      component: React.LazyExoticComponent<React.FC>;
      maxCols: Record<Breakpoint, number>;
      minCols: Record<Breakpoint, number>;
      name: string;
    }[][]
  >;
  const { firstRequest, setFirstRequest, setSummaryInfo } =
    useContext(SummaryInfoContext);
  const { requestParams, requestSummaryInfo, summaryInfo } = useSummaryInfo();

  useEffect(() => {
    const c = Object.assign({}, cardsAvailableRef.current);
    Object.keys(c).forEach((key) => {
      if (c[key].routeId && ROUTER_MAP[c[key].routeId as RouteID]) {
        c[key].available =
          ROUTER_MAP[c[key].routeId as RouteID].disabled === false;
        if (
          c[key].routeId === 'LenovoSmartLock' &&
          ROUTER_MAP['LenovoIdentityAdvisor'].disabled === false
        ) {
          c[key].available = false;
        }
      }
    });
    setCardsAvailable(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routes]);

  useEffect(() => {
    const currentStyles: Record<string, object> = {};
    const totalCols = { ...DEF_COLS };
    const currentCards = flatten(
      cardConfig.current
        .map((group) =>
          group.filter((item) => cardsAvailable[item.name].available)
        )
        .filter((t) => t.length)
        /* 
        this algorithm will pick the minCols as default and count the remaining cols
        in the last row then try to pick the maxCols from the end to the frond fill the row 
        
        eg: we have a 6 cols item already placed before, and we need to allocate 3 items 
        with minCols 3 and maxCols 6
        first we can place items using minCols, then it can get like [6,3,3][3...] 
        then we can get the last row also has 9 remaining cols
        we want to fill the row so we can select some items using maxCols
        and get how many items it should have by using the (restCols) / (maxCols-minCols)
        9 / (6-3) = 3, so there needs 3 items to pick the maxCols 
        finally the arrangement will be like [6,6][6,6], it looks good!
        */
        .map((group) => {
          // each item in a group should have same minCols and maxCols
          const { maxCols, minCols } = group[0];
          const resultCols: Record<Breakpoint, number>[] = [
            ...Array(group.length),
          ].map(() => Object.assign({}, minCols));
          const restCols = { ...DEF_COLS };

          bps.forEach((bp) => {
            // calculate the rest cols on the last row, the last "% 12" is make 12 cols to 0 cols
            restCols[bp] =
              (12 - ((totalCols[bp] + group.length * minCols[bp]) % 12)) % 12;
            if (maxCols[bp] !== minCols[bp]) {
              const count = restCols[bp] / (maxCols[bp] - minCols[bp]);
              for (let i = 0; i < count && i <= group.length - 1; i++) {
                resultCols[group.length - i - 1][bp] = maxCols[bp];
              }
              // totalCols add the increased cols
              totalCols[bp] += (maxCols[bp] - minCols[bp]) * count;
            }
            totalCols[bp] += group.length * minCols[bp];
          });

          return group.map((item, index) => ({
            ...item,
            cols: resultCols[index],
          }));
        })
    );
    currentCards.forEach((card, idx) => {
      currentStyles[`& :nth-of-type(${idx + 1})`] = bps.reduce(
        (style, bp) => {
          style[bp] = {
            gridColumn: `span ${card.cols[bp]}`,
          };
          return style;
        },
        {} as Record<Breakpoint, object>
      );
    });
    setCards(currentCards);
    setCardsStyle(currentStyles);
  }, [cardsAvailable]);

  useEffect(() => {
    if (summaryInfo.smartLockSubscribe) {
      setSummaryInfo(summaryInfo);
    }
  }, [summaryInfo]);

  useMount(() => {
    if (!firstRequest) {
      requestSummaryInfo(requestParams);
    }
  });

  useUnmount(() => {
    setFirstRequest(false);
  });

  return { cards, cardsStyle, HWResourceEvents };
};
