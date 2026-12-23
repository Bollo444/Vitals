import { JoinCompanyIcon } from '@components/join-company/join-company-icon';
import { MenuInfo } from '@components/navigation/navigation-config';
import { DeviceSettingsIcon } from '@images/navigation/device-settings-icon';
import { DeviceSettingsSelectedIcon } from '@images/navigation/device-settings-selected-icon';
import { HomeIcon } from '@images/navigation/home-icon';
import { HomeSelectedIcon } from '@images/navigation/home-selected-icon';
import { IdentityAdvisorIcon } from '@images/navigation/identity-advisor-icon';
import { IdentityAdvisorSelectedIcon } from '@images/navigation/identity-advisor-selected-icon';
import { LockIcon } from '@images/navigation/lock-icon';
import { LockSelectedIcon } from '@images/navigation/lock-selected-icon';
import { PartsIcon } from '@images/navigation/parts-icon';
import { PartsSelectedIcon } from '@images/navigation/parts-selected-icon';
import { SecurityIcon } from '@images/navigation/security-icon';
import { SecuritySelectedIcon } from '@images/navigation/security-selected-icon';
import { SystemUpdateIcon } from '@images/navigation/system-update-icon';
import { SystemUpdateSelectedIcon } from '@images/navigation/system-update-selected-icon';
import { UtilitiesIcon } from '@images/navigation/utilities-icon';
import { UtilitiesSelectedIcon } from '@images/navigation/utilities-selected-icon';
import { DotInHexagon } from '@mui/icons-material';
import { GearPeople } from '@mui/icons-material';
import { GearTune } from '@mui/icons-material';
import AppsIcon from '@mui/icons-material/Apps';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined';
import ComputerIcon from '@mui/icons-material/Computer';
import ComputerOutlinedIcon from '@mui/icons-material/ComputerOutlined';
import HelpIcon from '@mui/icons-material/Help';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import KeyboardAltIcon from '@mui/icons-material/KeyboardAlt';
import KeyboardAltOutlinedIcon from '@mui/icons-material/KeyboardAltOutlined';
import LaptopIcon from '@mui/icons-material/Laptop';
import MonitorIcon from '@mui/icons-material/Monitor';
import MonitorOutlinedIcon from '@mui/icons-material/MonitorOutlined';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import MusicNoteOutlinedIcon from '@mui/icons-material/MusicNoteOutlined';
import NetworkWifiIcon from '@mui/icons-material/NetworkWifi';
import NetworkWifiOutlinedIcon from '@mui/icons-material/NetworkWifiOutlined';
import PowerIcon from '@mui/icons-material/Power';
import PowerOutlinedIcon from '@mui/icons-material/PowerOutlined';
import PrivacyTipIcon from '@mui/icons-material/PrivacyTip';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import ScienceIcon from '@mui/icons-material/Science';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import StorefrontIcon from '@mui/icons-material/ShoppingCart';
import StorefrontOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import SpeedIcon from '@mui/icons-material/Speed';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import WidgetsIcon from '@mui/icons-material/Widgets';
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';

import { DiscoveryIcon } from './discovery';
import { QiraIcon } from './qira';
import { SmartCareIcon } from './smart-care';
import { SmartShareOutlined } from './smart-share';

const SETTINGS_NAVIGATION: MenuInfo = {
  child: [
    {
      child: [],
      icon: {
        default: PowerOutlinedIcon,
        selected: PowerIcon,
      },
      id: 'Power',
      label: 'menu.power',
      route: 'Power',
    },
    {
      child: [],
      icon: {
        default: MonitorOutlinedIcon,
        selected: MonitorIcon,
      },
      id: 'DisplayCamera',
      label: 'menu.display',
      route: 'DisplayCamera',
    },
    {
      child: [],
      icon: {
        default: MusicNoteOutlinedIcon,
        selected: MusicNoteIcon,
      },
      id: 'Audio',
      label: 'menu.sound',
      route: 'Audio',
    },
    {
      child: [],
      icon: {
        default: KeyboardAltOutlinedIcon,
        selected: KeyboardAltIcon,
      },
      id: 'InputAccessories',
      label: 'menu.input',
      route: 'InputAccessories',
    },
    {
      child: [],
      icon: {
        default: NetworkWifiOutlinedIcon,
        selected: NetworkWifiIcon,
      },
      id: 'WiFiSecurity',
      label: 'network.title',
      route: 'WiFiSecurity',
    },
    {
      child: [],
      icon: {
        default: TouchAppOutlinedIcon,
        selected: TouchAppIcon,
      },
      id: 'Gestures',
      label: 'menu.gestures',
      route: 'Gestures',
    },
    {
      child: [],
      icon: {
        default: DotInHexagon,
        selected: DotInHexagon,
      },
      id: 'Modes',
      label: 'menu.modes',
      route: 'Modes',
    },
    {
      child: [],
      icon: {
        default: WidgetsOutlinedIcon,
        selected: WidgetsIcon,
      },
      id: 'Widgets',
      label: 'menu.widgets',
      route: 'Widgets',
    },
    {
      child: [],
      icon: {
        default: PrivacyTipOutlinedIcon,
        selected: PrivacyTipIcon,
      },
      id: 'PrivacyProtection',
      label: 'menu.privacyProtection',
      route: 'PrivacyProtection',
    },
    {
      child: [],
      icon: {
        default: GearPeople,
        selected: GearTune,
      },
      id: 'AdvancedDeviceSettings',
      label: 'menu.advancedSettings',
      route: 'AdvancedDeviceSettings',
    },
    {
      child: [],
      icon: {
        default: CleaningServicesOutlinedIcon,
        selected: CleaningServicesIcon,
      },
      id: 'MemoryCleaner',
      label: 'menu.memorycleaner',
      route: 'MemoryCleaner',
    },
    {
      child: [],
      icon: {
        default: ComputerOutlinedIcon,
        selected: ComputerIcon,
      },
      id: 'DeviceDetail',
      label: 'deviceDetails',
      route: 'DeviceDetail',
    },
  ],
  icon: {
    default: DeviceSettingsIcon,
    selected: DeviceSettingsSelectedIcon,
  },
  id: 'DeviceSettings',
  isCategory: true,
  label: 'deviceSettings',
};

const ALL_BETA_FEATURES: MenuInfo[] = [
  {
    child: [],
    id: 'OSD',
    label: 'menu.osd',
    route: 'OSD',
  },
  {
    child: [],
    id: 'Wallpaper',
    label: 'menu.wallpaper',
    route: 'Wallpaper',
  },
  {
    child: [],
    id: 'FileCleaner',
    label: 'menu.fileCleaner',
    route: 'FileCleaner',
  },
  {
    child: [],
    id: 'DeviceProtection',
    label: 'menu.deviceProtection',
    route: 'DeviceProtection',
  },
  {
    child: [],
    id: 'StartupBoost',
    label: 'menu.startupBoost',
    route: 'StartupBoost',
  },
];

const JOIN_COMPANY_FEATURE: MenuInfo = {
  child: [],
  icon: {
    default: JoinCompanyIcon,
    selected: JoinCompanyIcon,
  },
  id: 'JoinCompany',
  label: 'menu.joinCompany',
  route: 'JoinCompany',
};

export let BETA_FEATURES: MenuInfo[] = ALL_BETA_FEATURES;

export const navigationInfo: MenuInfo[] = [
  {
    child: [],
    icon: {
      default: HomeIcon,
      selected: HomeSelectedIcon,
    },
    id: 'Home',
    label: 'menu.home',
    route: 'Home',
  },
  {
    child: [],
    icon: {
      default: SportsEsportsOutlinedIcon,
      selected: SportsEsportsIcon,
    },
    id: 'Gaming',
    label: 'menu.gamingSettings',
    route: 'Gaming',
  },
  {
    child: [],
    icon: {
      default: LaptopIcon,
      selected: LaptopIcon,
    },
    id: 'MyDevice',
    label: 'menu.device',
  },
  SETTINGS_NAVIGATION,
  {
    child: [],
    icon: {
      default: MonitorOutlinedIcon,
      selected: MonitorIcon,
    },
    id: 'Monitor',
    label: 'menu.monitor',
    route: 'Monitor',
  },
  {
    child: [],
    icon: {
      default: SystemUpdateIcon,
      selected: SystemUpdateSelectedIcon,
    },
    id: 'SystemUpdate',
    label: 'menu.systemUpdate',
    route: 'SystemUpdate',
  },
  {
    child: [
      {
        child: [],
        id: 'HardwareScan',
        label: 'menu.deviceDiagnostics',
        route: 'HardwareScan',
      },
      {
        child: [],
        id: 'HardwareScanResults',
        label: 'menu.deviceDiagnostics',
        route: 'HardwareScanResults',
      },
      {
        child: [],
        id: 'Snapshot',
        label: 'menu.deviceDiagnostics',
        route: 'Snapshot',
      },
      {
        child: [],
        id: 'Advanced',
        label: 'menu.deviceDiagnostics',
        route: 'Advanced',
      },
      {
        child: [],
        id: 'ThermalMonitor',
        label: 'menu.deviceDiagnostics',
        route: 'ThermalMonitor',
      },
    ],
    icon: {
      default: TrackChangesOutlinedIcon,
      selected: TrackChangesIcon,
    },
    id: 'HardwareScan',
    isCategory: true,
    label: 'menu.deviceDiagnostics',
    route: 'HardwareScan',
  },
  {
    child: [],
    icon: {
      default: AppsOutlinedIcon,
      selected: AppsIcon,
    },
    id: 'MySoftware',
    label: 'account.modernPreload',
    route: 'MySoftware',
  },
  {
    child: [],
    icon: {
      default: StorefrontOutlinedIcon,
      selected: StorefrontIcon,
    },
    id: 'HardwareStore',
    label: 'menu.hardwareStore',
    route: 'HardwareStore',
  },
  {
    child: [
      {
        child: [],
        id: 'MySecurity',
        label: 'mySecurity',
        route: 'MySecurity',
      },
      {
        child: [],
        id: 'OnlineProtection',
        label: 'menu.onlineProtection',
        route: 'OnlineProtection',
      },
    ],
    icon: {
      default: SecurityIcon,
      selected: SecuritySelectedIcon,
    },
    id: 'Security',
    isCategory: true,
    label: 'menu.security',
  },
  {
    child: [
      {
        child: [],
        id: 'LenovoSmartScanner',
        label: 'menu.smartScanner',
        route: 'LenovoSmartScanner',
      },
      {
        child: [],
        id: 'LenovoAware',
        label: 'menu.lenovoAware',
        route: 'LenovoAware',
      },
    ],
    icon: {
      default: RocketLaunchOutlinedIcon,
      selected: RocketLaunchIcon,
    },
    id: 'Productivity',
    isCategory: true,
    label: 'menu.productivity',
    route: 'ELearningZone',
  },
  {
    child: [
      {
        child: [],
        id: 'Utilities',
        label: 'menu.utilities',
        route: 'Utilities',
      },
    ],
    icon: {
      default: UtilitiesIcon,
      selected: UtilitiesSelectedIcon,
    },
    id: 'Utilities',
    isCategory: true,
    label: 'menu.utilities',
    route: 'Utilities',
  },
  {
    child: [
      {
        child: [],
        id: 'SupportServices',
        label: 'menu.supportServices',
        route: 'SupportServices',
      },
      {
        child: [],
        id: 'SupportHowTo',
        label: 'menu.supportHowTo',
        route: 'SupportHowTo',
      },
      {
        child: [],
        id: 'SupportWarrantyUpgrade',
        label: 'menu.supportWarrantyUpgrade',
        route: 'SupportWarrantyUpgrade',
      },
      {
        child: [],
        id: 'MachineFix',
        label: 'tutorial.machineFix.title',
        route: 'MachineFix',
      },
    ],
    icon: {
      default: HelpOutlineOutlinedIcon,
      selected: HelpIcon,
    },
    id: 'Support',
    isCategory: true,
    label: 'support.title',
  },
  {
    child: [
      {
        child: [],
        id: 'VirtualExpert',
        label: 'menu.virtualExpert',
        route: 'VirtualExpert',
      },
      {
        child: [],
        id: 'VirtualExpertHome',
        label: 'menu.virtualExpert',
        route: 'VirtualExpertHome',
      },
      {
        child: [],
        id: 'VirtualExpertHowTo',
        label: 'menu.virtualExpert',
        route: 'VirtualExpertHowTo',
      },
      {
        child: [],
        id: 'VirtualExpertSnapshots',
        label: 'menu.virtualExpert',
        route: 'VirtualExpertSnapshots',
      },
      {
        child: [],
        id: 'VirtualExpertTroubleshooting',
        label: 'menu.virtualExpert',
        route: 'VirtualExpertTroubleshooting',
      },
    ],
    icon: {
      default: SmartCareIcon,
      selected: SmartCareIcon,
    },
    id: 'VirtualExpert',
    isCategory: true,
    label: 'menu.virtualExpert',
    route: 'VirtualExpert',
  },
  {
    child: [],
    icon: {
      default: SmartShareOutlined,
      selected: SmartShareOutlined,
    },
    id: 'SmartShare',
    label: 'menu.smartShare',
    route: 'SmartShare',
  },
  {
    child: [],
    icon: {
      default: DiscoveryIcon,
      selected: DiscoveryIcon,
    },
    id: 'Discovery',
    label: 'menu.discovery',
    route: 'Discovery',
  },
  {
    child: [
      {
        child: [],
        id: 'AI',
        label: '',
        route: 'AI',
      },
      {
        child: [],
        id: 'EmailAssistant',
        label: '',
        route: 'TryEmailAssistant',
      },
      {
        child: [],
        id: 'TryFileAssistant',
        label: '',
        route: 'TryFileAssistant',
      },
      {
        child: [],
        id: 'FileAssistant',
        label: '',
        route: 'FileAssistant',
      },
      {
        child: [],
        id: 'TryWallpaper',
        label: '',
        route: 'TryWallpaper',
      },
    ],
    icon: {
      default: ScienceOutlinedIcon,
      selected: ScienceIcon,
    },
    id: 'AI',
    isCategory: true,
    label: 'menu.ai',
    route: 'AI',
  },
  {
    child: [],
    icon: {
      default: QiraIcon,
      selected: QiraIcon,
    },
    id: 'LenovoQira',
    label: 'menu.lenovoQira',
    route: 'LenovoQira',
  },
  {
    child: [],
    icon: {
      default: IdentityAdvisorIcon,
      selected: IdentityAdvisorSelectedIcon,
    },
    id: 'LenovoIdentityAdvisor',
    label: 'menu.lenovoIdentityAdvisor',
    route: 'LenovoIdentityAdvisor',
  },
  {
    child: [],
    icon: {
      default: SpeedOutlinedIcon,
      selected: SpeedIcon,
    },
    id: 'LenovoSmartPerformance',
    label: 'menu.lenovoSmartPerformance',
    route: 'LenovoSmartPerformance',
  },
  {
    child: [],
    icon: {
      default: LockIcon,
      selected: LockSelectedIcon,
    },
    id: 'LenovoSmartLock',
    label: 'menu.lenovoSmartLock',
    route: 'LenovoSmartLock',
  },
  {
    child: [
      {
        child: [],
        id: 'PartsLookup',
        label: 'menu.partsLookup',
        route: 'SupportPartsLookUp',
      },
      {
        child: [],
        id: 'PartsSupport',
        label: 'menu.partsSupport',
        route: 'SupportPartsSupport',
      },
      {
        child: [],
        id: 'PartsOffer',
        label: 'menu.partsOffer',
        route: 'SupportPartsOffer',
      },
    ],
    icon: {
      default: PartsIcon,
      selected: PartsSelectedIcon,
    },
    id: 'Parts',
    isCategory: true,
    label: 'menu.parts',
  },
];
export { MENU_FIEXED_WIDTH } from './consts';
export { Navigation } from './navigation';

export const resortMenus = (
  menus: MenuInfo[],
  {
    hyp,
    modernPreloadAvailable,
    partsAvailable,
  }: {
    hyp: Record<string, unknown>;
    info: SystemInfo;
    modernPreloadAvailable: boolean;
    partsAvailable: boolean;
  }
) => {
  const supportVirtualExpert = Boolean(hyp['VirtualExpert']);
  if (supportVirtualExpert) {
    menus = menus.filter((m) => m.id !== 'Support');
  }
  if (!partsAvailable) {
    menus = menus.filter((m) => m.id !== 'Parts');
  }

  menus = menus.filter((t) => t.id !== 'MySoftware' || modernPreloadAvailable);
  const settingsIdx = menus.findIndex((m) => m.id === 'DeviceSettings');
  const settings = menus[settingsIdx];
  const myDevice = menus.find((m) => m.id === 'MyDevice');
  const utilities = menus.find((m) => m.id === 'Utilities');

  menus = menus.filter((t) => t.id !== 'MyDevice');
  if (myDevice) {
    const systemUpdate = myDevice.child.find((m) => m.id === 'SystemUpdate');
    if (systemUpdate) menus.splice(settingsIdx, 0, systemUpdate);
  }

  if (hyp['Utilities']) {
    ['WiFiSecurity', 'MemoryCleaner'].forEach((r) => {
      const idx = settings.child.findIndex((m) => m.id === r);
      if (idx > -1) {
        utilities!.child.push(settings.child[idx]);
        settings.child.splice(idx, 1);
      }
    });

    if (hyp['JoinCompany']) {
      utilities!.child.push(JOIN_COMPANY_FEATURE);
    }

    utilities!.child.push({
      child: [],
      id: 'SmartMeeting',
      label: 'menu.smartMeeting',
      route: 'SmartMeeting',
    });

    const betaConfig = hyp['BetaProgramConfig'] as {
      enableFeatures?: string[];
      officialFeatures?: {
        id: string;
        placement: string;
        protocol: string;
      }[];
    };
    const officialList = betaConfig?.officialFeatures ?? [];
    const officialIds = new Set(officialList.map((f) => f.id));
    const enabledIds = betaConfig?.enableFeatures ?? [];
    BETA_FEATURES = ALL_BETA_FEATURES.filter(
      (f) => !officialIds.has(f.id) && enabledIds.includes(f.id)
    );

    officialList
      .filter((f) => f.placement === 'utilities')
      .forEach((f) => {
        const item = ALL_BETA_FEATURES.find((m) => m.id === f.id);
        if (item) utilities!.child.push(item);
      });

    if (hyp['EnableBetaProgram']) {
      BETA_FEATURES.forEach((r) => {
        utilities!.child.push(r);
      });
    }
  }

  if (hyp['AdaptiveModes']) {
    const modesId = settings.child.findIndex((m) => m.id === 'Modes');
    if (modesId > -1) {
      settings.child[modesId].label = 'menu.smartModes';
    }
  }

  return menus;
};
