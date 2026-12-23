import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, isDemoMode } from './api';
import * as demoData from './demo';
import type {
  AppSettings,
  BatteryInfo,
  DeviceInfo,
  HardwareSnapshot,
  NetworkInfo,
  PrivacyReport,
  UpdateStatus,
} from './types';

interface DataState {
  demo: boolean;
  loaded: boolean;
  device: DeviceInfo | null;
  hardware: HardwareSnapshot | null;
  battery: BatteryInfo | null;
  network: NetworkInfo | null;
  privacy: PrivacyReport | null;
  updates: UpdateStatus | null;
  settings: AppSettings;
  cpuHistory: number[];
  memHistory: number[];
  refreshAll: () => Promise<void>;
  refreshFast: () => Promise<void>;
  setSettings: (s: AppSettings) => void;
  applySetting: (key: string, value: boolean) => Promise<void>;
  updatePrivacy: (id: string, protectedState: boolean) => Promise<void>;
  setPrivacyReport: (r: PrivacyReport) => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  autoRefresh: true,
  refreshSeconds: 2,
  showSerial: true,
  notifications: true,
  startWithWindows: false,
  compactCards: false,
};

const Ctx = createContext<DataState>(null as unknown as DataState);
export const useData = () => useContext(Ctx);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [demo, setDemo] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [hardware, setHardware] = useState<HardwareSnapshot | null>(null);
  const [battery, setBattery] = useState<BatteryInfo | null>(null);
  const [network, setNetwork] = useState<NetworkInfo | null>(null);
  const [privacy, setPrivacy] = useState<PrivacyReport | null>(null);
  const [updates, setUpdates] = useState<UpdateStatus | null>(null);
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [cpuHistory, setCpuHistory] = useState<number[]>([]);
  const [memHistory, setMemHistory] = useState<number[]>([]);
  const busy = useRef(false);

  const applyDemo = useCallback(() => {
    setDevice(demoData.demoDevice);
    setHardware(demoData.demoHardware);
    setBattery(demoData.demoBattery);
    setNetwork(demoData.demoNetwork);
    setPrivacy(demoData.demoPrivacy);
    setUpdates(demoData.demoUpdate);
    setSettingsState(demoData.demoSettings);
    setLoaded(true);
  }, []);

  const refreshAll = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const isDemo = await isDemoMode();
      if (isDemo) {
        setDemo(true);
        applyDemo();
        return;
      }
      const [d, h, b, n, s, u, p] = await Promise.all([
        api.getDeviceInfo(),
        api.getHardwareSnapshot(),
        api.getBatteryInfo(),
        api.getNetworkInfo(),
        api.getSettings(),
        api.checkUpdateStatus(),
        api.getPrivacyReport(),
      ]);
      setDevice(d);
      setHardware(h);
      setBattery(b);
      setNetwork(n);
      setSettingsState(s);
      setUpdates(u);
      setPrivacy(p);
      setLoaded(true);
    } catch (e) {
      console.error(e);
      setLoaded(true);
    } finally {
      busy.current = false;
    }
  }, [applyDemo]);

  const refreshFast = useCallback(async () => {
    if (busy.current) return;
    if (demo) {
      // Simulate gentle jitter so the demo still feels alive.
      setHardware((prev) => {
        if (!prev) return prev;
        const cpu = Math.max(2, Math.min(95, (prev.cpuPercent ?? 10) + (Math.random() - 0.5) * 8));
        return { ...prev, cpuPercent: Math.round(cpu * 10) / 10 };
      });
      return;
    }
    try {
      const [h, b] = await Promise.all([api.getHardwareSnapshot(), api.getBatteryInfo()]);
      setHardware(h);
      setBattery(b);
    } catch {
      /* transient poll error: keep last values */
    }
  }, [demo]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!hardware) return;
    setCpuHistory((h) => [...h.slice(-58), hardware.cpuPercent ?? 0]);
    if (hardware.memoryTotalBytes > 0) {
      const pct = ((hardware.memoryTotalBytes - hardware.memoryAvailableBytes) / hardware.memoryTotalBytes) * 100;
      setMemHistory((h) => [...h.slice(-58), pct]);
    }
  }, [hardware]);

  useEffect(() => {
    if (!settings.autoRefresh) return;
    const ms = Math.max(1, settings.refreshSeconds) * 1000;
    const t = setInterval(() => {
      void refreshFast();
    }, ms);
    return () => clearInterval(t);
  }, [settings.autoRefresh, settings.refreshSeconds, refreshFast]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const mode = settings.theme === 'system' ? (prefersDark ? 'dark' : 'light') : settings.theme;
      root.setAttribute('data-theme', mode);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [settings.theme]);

  // Refresh network much less frequently (expensive).
  useEffect(() => {
    if (demo) return;
    const t = setInterval(() => {
      api.getNetworkInfo().then(setNetwork).catch(() => {});
    }, 15000);
    return () => clearInterval(t);
  }, [demo]);

  const setSettings = useCallback((s: AppSettings) => {
    setSettingsState(s);
  }, []);

  const applySetting = useCallback(async (key: string, value: boolean) => {
    // Optimistically update local theme-ish settings, then persist.
    setSettingsState((prev) => {
      if (key === 'darkTheme') return { ...prev, theme: value ? 'dark' : 'light' };
      if (key === 'autoRefresh') return { ...prev, autoRefresh: value };
      if (key === 'showSerial') return { ...prev, showSerial: value };
      if (key === 'notifications') return { ...prev, notifications: value };
      if (key === 'startWithWindows') return { ...prev, startWithWindows: value };
      if (key === 'compactCards') return { ...prev, compactCards: value };
      return prev;
    });
    if (demo) return;
    try {
      const next = await api.applySetting(key, value);
      setSettingsState(next);
    } catch (e) {
      console.error(e);
    }
  }, [demo]);

  const updatePrivacy = useCallback(async (id: string, protectedState: boolean) => {
    if (demo) {
      setPrivacy((p) =>
        p
          ? {
              ...p,
              items: p.items.map((i) =>
                i.id === id ? { ...i, protected: protectedState, status: protectedState ? 'Protected' : 'Default' } : i,
              ),
            }
          : p,
      );
      return;
    }
    const next = await api.setPrivacy(id, protectedState);
    setPrivacy(next);
  }, [demo]);

  const setPrivacyReport = useCallback((r: PrivacyReport) => setPrivacy(r), []);

  const value: DataState = {
    demo,
    loaded,
    device,
    hardware,
    battery,
    network,
    privacy,
    updates,
    settings,
    cpuHistory,
    memHistory,
    refreshAll,
    refreshFast,
    setSettings,
    applySetting,
    updatePrivacy,
    setPrivacyReport,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
