import React, { useState } from 'react';
import {
  Bell,
  Info,
  Moon,
  Palette,
  RefreshCw,
  Rocket,
  Save,
  Settings as SettingsIcon,
  Sun,
  Monitor,
  Volume2,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Card, KV, Notice, Seg, Toggle, useToast } from '../ui';

export function Settings() {
  const { settings, applySetting, demo } = useData();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const set = (key: string, value: boolean) => {
    void applySetting(key, value).catch(() => {});
  };

  const changeRefresh = async (seconds: number) => {
    const next = { ...settings, refreshSeconds: seconds };
    setSaving(true);
    try {
      if (!demo) await api.saveSettings(next);
      // Reflect immediately.
      await applySetting('autoRefresh', next.autoRefresh);
      toast(`Refresh interval set to ${seconds}s`, 'good');
    } catch (e) {
      toast(String(e), 'bad');
    } finally {
      setSaving(false);
    }
  };

  const themeValue = settings.theme === 'system' ? 'system' : settings.theme;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Preferences</div>
          <h1>Settings</h1>
          <p>Appearance, live refresh, privacy and startup behaviour. All changes are stored locally in your APPDATA folder — nothing syncs to a server.</p>
        </div>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <Card title="Appearance" icon={<Palette size={15} />}>
          <div className="set-row">
            <div className="grow">
              <div className="t">Theme</div>
              <div className="d">Choose light, dark, or follow Windows.</div>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button
                className={`btn sm ${themeValue === 'light' ? 'primary' : ''}`}
                onClick={() => { set('darkTheme', false); }}
              >
                <Sun size={14} /> Light
              </button>
              <button
                className={`btn sm ${themeValue === 'dark' ? 'primary' : ''}`}
                onClick={() => { set('darkTheme', true); }}
              >
                <Moon size={14} /> Dark
              </button>
            </div>
          </div>
          <div className="set-row">
            <div className="grow">
              <div className="t">Compact cards</div>
              <div className="d">Denser spacing when you want more on screen.</div>
            </div>
            <button className={`switch ${settings.compactCards ? 'on' : ''}`} onClick={() => set('compactCards', !settings.compactCards)} />
          </div>
        </Card>

        <Card title="Live refresh" icon={<RefreshCw size={15} />}>
          <Toggle
            title="Auto-refresh hardware stats"
            desc="Poll CPU, memory and battery while Vantage Free is open."
            checked={settings.autoRefresh}
            onChange={(v) => set('autoRefresh', v)}
          />
          <div className="set-row">
            <div className="grow">
              <div className="t">Refresh interval</div>
              <div className="d">How often live figures update.</div>
            </div>
            <Seg
              value={String(settings.refreshSeconds)}
              onChange={(v) => void changeRefresh(Number(v))}
              options={[
                { value: '1', label: '1s' },
                { value: '2', label: '2s' },
                { value: '5', label: '5s' },
                { value: '10', label: '10s' },
              ]}
            />
          </div>
          {saving && <div className="faint" style={{ fontSize: 12 }}><span className="spin" /> Saving…</div>}
        </Card>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <Card title="Device & privacy" icon={<SettingsIcon size={15} />}>
          <Toggle
            title="Show serial number on device cards"
            desc="Turn off when sharing your screen or streaming."
            checked={settings.showSerial}
            onChange={(v) => set('showSerial', v)}
          />
          <Toggle
            title="Notifications"
            desc="Show tray notifications for battery alerts and scan results (in-app toasts now; tray support is purely local)."
            checked={settings.notifications}
            onChange={(v) => set('notifications', v)}
          />
          <div className="set-row">
            <div className="grow">
              <div className="t">Where settings live</div>
              <div className="d">%APPDATA%\VantageFree\settings.json — plain JSON, yours to back up or delete.</div>
            </div>
          </div>
        </Card>

        <Card title="Startup" icon={<Rocket size={15} />}>
          <Toggle
            title="Start Vantage Free with Windows"
            desc="Adds a single HKCU Run entry for this app. Turn off to remove it."
            checked={settings.startWithWindows}
            onChange={(v) => set('startWithWindows', v)}
          />
          <div className="set-row">
            <div className="grow">
              <div className="t">Run as admin?</div>
              <div className="d">Never required. Everything here works without elevation — nothing is changed system-wide.</div>
            </div>
            <span className="chip good">No elevation</span>
          </div>
          <div className="set-row">
            <div className="grow">
              <div className="t">Telemetry</div>
              <div className="d">None. This app has no analytics, no accounts, no ads.</div>
            </div>
            <span className="chip good">Zero</span>
          </div>
        </Card>
      </div>

      <Card title="About Vantage Free" icon={<Info size={15} />}>
        <div className="grid g3">
          <div>
            <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Version</div>
            <div style={{ fontWeight: 700 }}>1.0.0</div>
          </div>
          <div>
            <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>License</div>
            <div style={{ fontWeight: 700 }}>MIT — free forever</div>
          </div>
          <div>
            <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Price</div>
            <div style={{ fontWeight: 700 }}>$0, no paywalls</div>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <Notice>
            <Info size={14} /> Vantage Free is an independent, clean-room companion to Lenovo Vantage. It does not use Lenovo trademarks or logos, does not require a Lenovo ID, and never asks you to pay for a feature. Some controls (OEM charge limits, Dolby profiles, fan modes, firmware updates) live in vendor firmware/EC code that Windows does not expose; this app links you to the official Windows pages for those instead of faking them.
          </Notice>
        </div>
        <div className="btn-row" style={{ marginTop: 12 }}>
          <button className="btn sm" onClick={() => { void api.launchWindowsSettings('about').catch(() => toast('Open Windows Settings → System → About', '')); }}>
            <Monitor size={14} /> Windows About
          </button>
          <button className="btn sm" onClick={() => { void api.launchWindowsSettings('sound').catch(() => toast('Open Windows Settings → Sound', '')); }}>
            <Volume2 size={14} /> Sound settings
          </button>
          <button className="btn sm" onClick={() => { void api.launchWindowsSettings('update').catch(() => toast('Open Windows Update', '')); }}>
            <Bell size={14} /> Windows Update
          </button>
        </div>
      </Card>
    </div>
  );
}
