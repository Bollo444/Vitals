import { SvgIcon } from '@vantage/ampersand-ui';

import { Props as MetricProps } from '../app-event/click';

export type AccountMenuID =
  | 'about'
  | 'dailyCheckIn'
  | 'login'
  | 'logout'
  | 'modernPreload'
  | 'notificationCenter'
  | 'preference'
  | 'search'
  | 'tutorial'
  | 'udsMarketplace'
  | 'vantageOffers';

export interface AccountMenuInfo {
  action: MenuAction;
  group: MenuGroup;
  hide: boolean;
  icon?: typeof SvgIcon;
  id: AccountMenuID;
  label: string;
  path: string;
}

export type MenuAction =
  | ''
  | 'logout'
  | 'openAboutVantage'
  | 'openDailyCheckInModal'
  | 'openLenovoId'
  | 'openModernPreloadModal'
  | 'openNotificationCenterModal'
  | 'openTutorial'
  | 'toSearch'
  | 'toUdsMarketplace';

export type MenuGroup = 'appBarFeature' | 'feature' | 'lenovoid';

export const DEFAULT_ACCOUNT_MENU: (AccountMenuInfo & MetricProps)[] = [
  {
    action: '',
    group: 'feature',
    hide: true,
    id: 'vantageOffers',
    label: 'account.vantageOffers',
    path: '/vantage-offers',
  },
  {
    action: '',
    group: 'feature',
    hide: true,
    id: 'preference',
    label: 'preference.settings',
    path: '/settings',
  },
  {
    action: 'openAboutVantage',
    group: 'feature',
    hide: false,
    id: 'about',
    label: 'account.about',
    path: '',
  },
  {
    action: 'openTutorial',
    group: 'feature',
    hide: true,
    id: 'tutorial',
    label: 'account.tutorial',
    path: '',
  },
  {
    action: 'openLenovoId',
    group: 'feature',
    hide: false,
    id: 'login',
    label: 'account.login',
    path: '',
  },
  {
    action: 'logout',
    group: 'feature',
    hide: true,
    id: 'logout',
    label: 'account.logout',
    path: '',
  },
];

export const FEATURE_ACCOUNT_MENU: (AccountMenuInfo & MetricProps)[] = [
  {
    action: 'toSearch',
    group: 'appBarFeature',
    hide: false,
    id: 'search',
    label: 'a11y.appBar.search',
    path: '',
  },
  {
    action: 'openDailyCheckInModal',
    group: 'appBarFeature',
    hide: true,
    id: 'dailyCheckIn',
    label: 'checkIn.dailyTitle',
    path: '',
  },
  {
    action: 'openNotificationCenterModal',
    group: 'appBarFeature',
    hide: true,
    id: 'notificationCenter',
    label: 'notificationCenter.title',
    path: '',
  },
  {
    action: 'toUdsMarketplace',
    group: 'appBarFeature',
    hide: true,
    id: 'udsMarketplace',
    label: 'udsMarketplace',
    path: '',
  },
];
