import type {
  AppSettings,
  BatteryInfo,
  DeviceInfo,
  HardwareSnapshot,
  NetworkInfo,
  PrivacyReport,
  ScanReport,
  ThermalStatus,
  UpdateStatus,
} from './types';

// Demo data is used only when the UI runs in a plain browser (no Tauri
// runtime), e.g. `npm run dev` preview. Never sends or saves anything.

const GB = 1024 ** 3;

export const demoDevice: DeviceInfo = {
  manufacturer: 'Lenovo',
  family: 'Yoga Slim 7 14Q8X9',
  model: '83ED0001US',
  machineTypeModel: '83ED0001US',
  serial: 'PF544TTC',
  deviceId: 'DEMO-DEVICE-ID',
  biosVersion: 'NHCN62WW',
  biosDate: '2025-11-18',
  processor: 'Snapdragon X Elite X1E78100',
  totalMemoryBytes: 16 * GB,
  logicalProcessors: 12,
  osName: 'Windows 11 Home',
  osVersion: '25H2',
  osBuild: '26200.7000',
  isLenovo: true,
  isArm: true,
  enclosureType: 'Notebook',
  secureBoot: true,
  warranty: {
    available: false,
    note: 'Warranty lookup is an online Lenovo service. Vantage Free works fully offline.',
  },
};

export const demoHardware: HardwareSnapshot = {
  timestampMs: Date.now(),
  cpuPercent: 14,
  cpuName: 'Snapdragon X Elite X1E78100',
  cpuCores: 12,
  cpuClockMhz: 3800,
  memoryTotalBytes: 16 * GB,
  memoryAvailableBytes: 9.4 * GB,
  disks: [
    { name: 'SK hynix NVMe', mount: 'C:\\', totalBytes: 512 * GB, freeBytes: 318 * GB, fileSystem: 'NTFS' },
  ],
  gpu: [
    { name: 'Qualcomm Adreno X1-85', vendor: 'Qualcomm', driverVersion: '31.0.151.1', vramBytes: 2 * GB },
  ],
  uptimeSeconds: 18400,
};

export const demoBattery: BatteryInfo = {
  present: true,
  percent: 78,
  status: 'discharging',
  acOnline: false,
  charging: false,
  fullCharged: false,
  designCapacityMwh: 70000,
  fullChargeCapacityMwh: 58100,
  cycleCount: 543,
  healthPercent: 83,
  estimatedRemainingMinutes: 360,
  chargeLimit: null,
  note: null,
};

export const demoNetwork: NetworkInfo = {
  connected: true,
  interface: 'Microsoft Wi-Fi Direct Virtual Adapter',
  ssid: 'Home Wi-Fi',
  signalPercent: 82,
  signalLabel: 'Connected',
  security: 'Wi-Fi',
  profile: '192.168.1.24',
  adapters: [
    { name: 'Wi-Fi', description: 'Wi-Fi', mac: 'A0:B1:C2:D3:E4:F5', status: 'connected', connected: true, linkSpeedMbps: 866 },
    { name: 'Ethernet', description: 'Ethernet', mac: '00:11:22:33:44:55', status: 'disconnected', connected: false, linkSpeedMbps: null },
  ],
  note: null,
};

export const demoScan: ScanReport = {
  startedMs: Date.now() - 1800,
  finishedMs: Date.now(),
  overall: 'warn',
  passed: 4,
  warnings: 1,
  failed: 0,
  checks: [
    { id: 'battery-health', name: 'Battery health', status: 'warn', detail: 'Battery health 83.0%. Consider conservation mode.' },
    { id: 'memory', name: 'Memory', status: 'pass', detail: '41% used of 16.0 GB.' },
    { id: 'storage', name: 'Storage', status: 'pass', detail: 'C:\\: 62% free of 512.0 GB.' },
    { id: 'cpu', name: 'Processor', status: 'pass', detail: '14.0% load on 12 cores.' },
    { id: 'gpu', name: 'Graphics', status: 'pass', detail: 'Qualcomm Adreno X1-85' },
  ],
  batteryHealthPercent: 83,
  memoryUsedPercent: 41,
  diskFreePercent: 62,
  cpuPercent: 14,
};

export const demoPrivacy: PrivacyReport = {
  items: [
    { id: 'telemetry', name: 'Diagnostic data', detail: 'Windows diagnostic data level: Basic.', protected: true, actionable: true, kind: 'telemetry', settingsPage: 'privacy', status: 'Basic' },
    { id: 'inking', name: 'Inking & typing personalization', detail: 'Restricted: your inking dictionary is not shared or stored.', protected: true, actionable: true, kind: 'bool', settingsPage: 'privacy', status: 'Restricted' },
    { id: 'typing', name: 'Typing personalization', detail: 'Restricted: your typing history is not shared.', protected: true, actionable: true, kind: 'bool', settingsPage: 'privacy', status: 'Restricted' },
    { id: 'feedback', name: 'Feedback requests', detail: 'Windows will not ask you for feedback.', protected: true, actionable: true, kind: 'feedback', settingsPage: 'privacy', status: 'Off' },
    { id: 'ads', name: 'Advertising ID', detail: 'Disabled: Windows will not use an advertising ID for you.', protected: true, actionable: true, kind: 'bool', settingsPage: 'privacy', status: 'Disabled' },
    { id: 'activity', name: 'Activity history', detail: 'Disabled: Windows does not publish your activity history.', protected: true, actionable: true, kind: 'bool', settingsPage: 'privacy', status: 'Disabled' },
    { id: 'microphone', name: 'Microphone access', detail: 'Microphone consent: Allow.', protected: false, actionable: false, kind: 'info', settingsPage: 'privacy', status: 'Allow' },
    { id: 'camera', name: 'Camera access', detail: 'Camera consent: Allow.', protected: false, actionable: false, kind: 'info', settingsPage: 'privacy', status: 'Allow' },
  ],
  note: 'Vantage Free sends nothing anywhere. These switches edit your own Windows user settings (HKCU) and are fully reversible.',
};

export const demoUpdate: UpdateStatus = {
  currentVersion: '25H2',
  build: '26200.7000',
  osName: 'Windows 11 Home',
  pendingReboot: false,
  lastInstalled: {
    hotfixId: 'KB5070495',
    description: 'Security Update',
    installedOn: '2026-01-14',
    installedBy: 'NT AUTHORITY\\SYSTEM',
  },
  recent: [
    { hotfixId: 'KB5070495', description: 'Security Update', installedOn: '2026-01-14', installedBy: 'NT AUTHORITY\\SYSTEM' },
    { hotfixId: 'KB5068861', description: 'Cumulative Update', installedOn: '2025-12-10', installedBy: 'NT AUTHORITY\\SYSTEM' },
    { hotfixId: 'KB5071112', description: '.NET Update', installedOn: '2025-12-10', installedBy: 'NT AUTHORITY\\SYSTEM' },
  ],
  note: '',
};

export const demoSettings: AppSettings = {
  theme: 'system',
  autoRefresh: true,
  refreshSeconds: 2,
  showSerial: true,
  notifications: true,
  startWithWindows: false,
  compactCards: false,
};

export const demoThermal: ThermalStatus = {
  zones: [
    { name: '\\_SB.TZ0', celsius: 57.9 },
    { name: '\\_SB.TZ1', celsius: 56.9 },
    { name: '\\_SB.TZ98', celsius: 55.9 },
    { name: '\\_SB.TZ2', celsius: 52.9 },
    { name: '\\_SB.TZ3', celsius: 51.9 },
    { name: '\\_SB.TZ11', celsius: 49.9 },
    { name: '\\_SB.TZ31', celsius: 47.9 },
  ],
  hottestCelsius: 57.9,
  fanMode: 'balanced',
  fanModeRaw: 19,
  fanControlAvailable: true,
  fanAccessDenied: false,
  elevated: false,
  note: 'Changing the fan mode needs administrator rights — run Vantage Free as administrator.',
};
