import { invoke } from '@tauri-apps/api/core';
import type {
  AiChatResponse,
  AiConfig,
  AiMessage,
  AppSettings,
  BatteryInfo,
  DeviceInfo,
  HardwareSnapshot,
  NetworkInfo,
  PrivacyReport,
  ScanReport,
  StartupEntry,
  ThermalStatus,
  UpdateEntry,
  UpdateStatus,
} from './types';

function hasTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/**
 * Wait very briefly for the Tauri IPC bridge to appear. In dev (Vite in a
 * normal browser) there is no bridge, so callers fall back to demo data.
 */
async function ensureBridge(): Promise<boolean> {
  if (hasTauri()) return true;
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 50));
    if (hasTauri()) return true;
  }
  return false;
}

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  if (!(await ensureBridge())) {
    throw new Error('Bridge unavailable');
  }
  return invoke<T>(command, args);
}

export const api = {
  getDeviceInfo: () => call<DeviceInfo>('get_device_info'),
  getHardwareSnapshot: () => call<HardwareSnapshot>('get_hardware_snapshot'),
  runScan: () => call<ScanReport>('run_scan'),
  getBatteryInfo: () => call<BatteryInfo>('get_battery_info'),
  getNetworkInfo: () => call<NetworkInfo>('get_network_info'),
  getSettings: () => call<AppSettings>('get_settings'),
  saveSettings: (settings: AppSettings) => call<void>('save_settings', { settings }),
  getPrivacyReport: () => call<PrivacyReport>('get_privacy_report'),
  setPrivacy: (id: string, protectedState: boolean) =>
    call<PrivacyReport>('set_privacy', { toggle: { id, protected: protectedState } }),
  checkUpdateStatus: () => call<UpdateStatus>('check_update_status'),
  getUpdateHistory: () => call<UpdateEntry[]>('get_update_history'),
  applySetting: (key: string, value: boolean) =>
    call<AppSettings>('apply_setting', { toggle: { key, value } }),
  launchWindowsSettings: (page: string) => call<void>('launch_windows_settings', { page }),
  listStartup: () => call<StartupEntry[]>('list_startup'),
  setStartupEnabled: (name: string, enabled: boolean) =>
    call<void>('set_startup_enabled', { toggle: { name, enabled } }),
  cleanMemory: () => call<CleanResult>('clean_memory'),
  identifyStartup: (name: string) => call<string | null>('identify_startup', { name }),
  getAiConfig: () => call<AiConfig>('get_ai_config'),
  saveAiConfig: (config: AiConfig) => call<AiConfig>('save_ai_config', { config }),
  aiChat: (question: string, context: string, history: AiMessage[]) =>
    call<AiChatResponse>('ai_chat', { request: { question, context, history } }),
  aiTestConnection: () => call<string>('ai_test_connection'),
  getThermalStatus: () => call<ThermalStatus>('get_thermal_status'),
  setFanMode: (mode: string) => call<ThermalStatus>('set_fan_mode', { mode }),
};

export interface CleanResult {
  beforeMb: number;
  afterMb: number;
  workingSetTrimmed: number;
  processesTrimmed: number;
  note: string;
}

export const isDemoMode = async (): Promise<boolean> => !(await ensureBridge());
