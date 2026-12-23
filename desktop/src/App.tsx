import React, { useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Bot,
  Cpu,
  Gauge,
  HardDrive,
  Heart,
  Info,
  Laptop,
  Minus,
  Network as NetworkIcon,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  Square,
  Stethoscope,
  Wrench,
  X,
  Rocket,
  Download,
} from 'lucide-react';
import { DataProvider, useData } from './data';
import { Home } from './panels/Home';
import { Ai } from './panels/Ai';
import { Performance } from './panels/Performance';
import { Device } from './panels/Device';
import { Battery } from './panels/Battery';
import { Storage } from './panels/Storage';
import { Network } from './panels/Network';
import { Diagnostics } from './panels/Diagnostics';
import { Updates } from './panels/Updates';
import { Privacy } from './panels/Privacy';
import { Startup } from './panels/Startup';
import { Utilities } from './panels/Utilities';
import { Settings } from './panels/Settings';
import { About } from './panels/About';
import type { PageId } from './types';
import { ToastProvider, useToast } from './ui';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ReactNode;
}

const NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: <Gauge size={20} /> },
  { id: 'ai', label: 'AI', icon: <Bot size={20} /> },
  { id: 'performance', label: 'Performance', icon: <Activity size={20} /> },
  { id: 'device', label: 'My device', icon: <Laptop size={20} /> },
  { id: 'battery', label: 'Battery', icon: <BatteryCharging size={20} /> },
  { id: 'storage', label: 'Storage', icon: <HardDrive size={20} /> },
  { id: 'network', label: 'Network', icon: <NetworkIcon size={20} /> },
  { id: 'diagnostics', label: 'Diagnostics', icon: <Stethoscope size={20} /> },
  { id: 'updates', label: 'Updates', icon: <Download size={20} /> },
  { id: 'privacy', label: 'Privacy', icon: <ShieldCheck size={20} /> },
  { id: 'startup', label: 'Startup', icon: <Rocket size={20} /> },
  { id: 'utilities', label: 'Utilities', icon: <Wrench size={20} /> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon size={20} /> },
  { id: 'about', label: 'About', icon: <Info size={20} /> },
];

export function AppShell() {
  return (
    <DataProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </DataProvider>
  );
}

function Shell() {
  const [page, setPage] = useState<PageId>('home');
  const { refreshAll, loaded, demo } = useData();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const go = (p: PageId) => {
    setPage(p);
  };

  const doRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refreshAll();
      toast('Refreshed', 'good');
    } finally {
      setRefreshing(false);
    }
  };

  const windowControls = async (action: 'min' | 'max' | 'close') => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const w = getCurrentWindow();
      if (action === 'min') await w.minimize();
      if (action === 'max') await w.toggleMaximize();
      if (action === 'close') await w.close();
    } catch {
      /* browser preview: no native window */
    }
  };

  return (
    <div className="app">
      <header className="titlebar" data-tauri-drag-region>
        <div className="brand" data-tauri-drag-region>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 21s-7.5-4.4-9.6-9.1C.9 8.3 2.6 4.5 6.2 4.5c2.2 0 3.9 1.2 5.8 3.3 1.9-2.1 3.6-3.3 5.8-3.3 3.6 0 5.3 3.8 3.8 7.4C19.5 16.6 12 21 12 21Z" fill="currentColor" />
          </svg>
          <span>Vantage Free</span>
        </div>
        <span className="tb-title" data-tauri-drag-region>
          {demo ? 'Preview mode — free forever' : 'All features unlocked · free forever'}
        </span>
        <div className="spacer" data-tauri-drag-region />
        <button title="Refresh" onClick={() => void doRefresh()} aria-label="Refresh">
          {refreshing ? <span className="spin" /> : <RefreshCw size={15} />}
        </button>
        <button title="Minimize" onClick={() => void windowControls('min')} aria-label="Minimize">
          <Minus size={15} />
        </button>
        <button title="Maximize" onClick={() => void windowControls('max')} aria-label="Maximize">
          <Square size={13} />
        </button>
        <button className="close" title="Close" onClick={() => void windowControls('close')} aria-label="Close">
          <X size={15} />
        </button>
      </header>

      <nav className="rail" aria-label="Main navigation">
        {NAV.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`rail-item ${page === n.id ? 'active' : ''}`}
            onClick={() => go(n.id)}
            title={n.label}
            aria-current={page === n.id ? 'page' : undefined}
          >
            {n.icon}
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {!loaded ? (
          <div className="empty"><span className="spin" /> Starting Vantage Free…</div>
        ) : (
          <>
            {page === 'home' && <Home go={go} />}
            {page === 'ai' && <Ai />}
            {page === 'performance' && <Performance />}
            {page === 'device' && <Device />}
            {page === 'battery' && <Battery />}
            {page === 'storage' && <Storage />}
            {page === 'network' && <Network />}
            {page === 'diagnostics' && <Diagnostics />}
            {page === 'updates' && <Updates />}
            {page === 'privacy' && <Privacy />}
            {page === 'startup' && <Startup />}
            {page === 'utilities' && <Utilities />}
            {page === 'settings' && <Settings />}
            {page === 'about' && <About go={go} />}
          </>
        )}
      </main>
    </div>
  );
}

export const _unused = [Cpu, Heart];
