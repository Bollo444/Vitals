import { createContext } from 'react';

export type AppEventParent =
  | 'accessibilityStatement'
  | 'appBar'
  | 'AppTutorialPage'
  | 'BetaFeaturePage'
  | 'ComponentVersions'
  | 'Dashboard'
  | 'DeviceDetail'
  | 'DeviceSettings'
  | 'licenseAgreement'
  | 'Modern Preload'
  | 'navbar'
  | 'NavigationLenovoAccount.Submenu'
  | 'NotificationPromotionPage'
  | 'openSourceLicenses'
  | 'Page.Dashboard.About'
  | 'Page.Dashboard.Activation'
  | 'Page.Search'
  | 'Preference'
  | 'PrivacyDialog'
  | 'SettingsPage'
  | 'SmartMeetingDialog'
  | 'StoreRatingBox'
  | 'SubAppPage'
  | 'SurveyPage'
  | 'SystemUpdate'
  | 'UtilitiesPage'
  | 'WelcomePage'
  | 'WhatsNewPage';

export interface AppEventProps {
  parent: AppEventParent;
}

export const AppEventContext = createContext<AppEventProps>({
  parent: 'Dashboard',
});
