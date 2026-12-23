export type PageId =
  | 'home'
  | 'ai'
  | 'performance'
  | 'device'
  | 'battery'
  | 'storage'
  | 'network'
  | 'diagnostics'
  | 'updates'
  | 'privacy'
  | 'startup'
  | 'utilities'
  | 'settings'
  | 'about';

export interface AiConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
  enabled: boolean;
}

export interface AiMessage {
  role: string;
  content: string;
}

export interface AiChatResponse {
  reply: string;
  model: string;
  usage: number | null;
}

export interface WarrantyInfo {
  available: boolean;
  note: string;
}

export interface DeviceInfo {
  manufacturer: string;
  family: string;
  model: string;
  machineTypeModel: string;
  serial: string;
  deviceId: string;
  biosVersion: string;
  biosDate: string;
  processor: string;
  totalMemoryBytes: number;
  logicalProcessors: number;
  osName: string;
  osVersion: string;
  osBuild: string;
  isLenovo: boolean;
  isArm: boolean;
  enclosureType: string;
  secureBoot: boolean | null;
  warranty: WarrantyInfo;
}

export interface DiskInfo {
  name: string;
  mount: string;
  totalBytes: number;
  freeBytes: number;
  fileSystem: string;
}

export interface GpuInfo {
  name: string;
  vendor: string;
  driverVersion: string;
  vramBytes: number | null;
}

export interface HardwareSnapshot {
  timestampMs: number;
  cpuPercent: number | null;
  cpuName: string;
  cpuCores: number;
  cpuClockMhz: number | null;
  memoryTotalBytes: number;
  memoryAvailableBytes: number;
  disks: DiskInfo[];
  gpu: GpuInfo[];
  uptimeSeconds: number;
}

export interface ScanCheck {
  id: string;
  name: string;
  status: 'pass' | 'warn' | 'fail' | string;
  detail: string;
}

export interface ScanReport {
  startedMs: number;
  finishedMs: number;
  overall: string;
  passed: number;
  warnings: number;
  failed: number;
  checks: ScanCheck[];
  batteryHealthPercent: number | null;
  memoryUsedPercent: number | null;
  diskFreePercent: number | null;
  cpuPercent: number | null;
}

export interface BatteryInfo {
  present: boolean;
  percent: number | null;
  status: string;
  acOnline: boolean | null;
  charging: boolean | null;
  fullCharged: boolean | null;
  designCapacityMwh: number | null;
  fullChargeCapacityMwh: number | null;
  cycleCount: number | null;
  healthPercent: number | null;
  estimatedRemainingMinutes: number | null;
  chargeLimit: number | null;
  note: string | null;
}

export interface AdapterInfo {
  name: string;
  description: string;
  mac: string | null;
  status: string;
  connected: boolean;
  linkSpeedMbps: number | null;
}

export interface NetworkInfo {
  connected: boolean;
  interface: string | null;
  ssid: string | null;
  signalPercent: number | null;
  signalLabel: string | null;
  security: string | null;
  profile: string | null;
  adapters: AdapterInfo[];
  note: string | null;
}

export interface AppSettings {
  theme: string;
  autoRefresh: boolean;
  refreshSeconds: number;
  showSerial: boolean;
  notifications: boolean;
  startWithWindows: boolean;
  compactCards: boolean;
}

export interface PrivacyItem {
  id: string;
  name: string;
  detail: string;
  protected: boolean;
  actionable: boolean;
  kind: string;
  settingsPage: string;
  status: string;
}

export interface PrivacyReport {
  items: PrivacyItem[];
  note: string;
}

export interface UpdateEntry {
  hotfixId: string;
  description: string;
  installedOn: string;
  installedBy: string;
}

export interface UpdateStatus {
  currentVersion: string;
  build: string;
  osName: string;
  pendingReboot: boolean;
  lastInstalled: UpdateEntry | null;
  recent: UpdateEntry[];
  note: string;
}

export interface StartupEntry {
  name: string;
  command: string;
  source: string;
  enabled: boolean;
}

export interface ThermalZone {
  name: string;
  celsius: number;
}

export interface ThermalStatus {
  zones: ThermalZone[];
  hottestCelsius: number | null;
  fanMode: string | null;
  fanModeRaw: number | null;
  fanControlAvailable: boolean;
  fanAccessDenied: boolean;
  elevated: boolean;
  note: string | null;
}
