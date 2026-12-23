import React, { useEffect, useState } from 'react';
import { Info, Power, RefreshCw, Rocket, Settings } from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import type { StartupEntry } from '../types';
import { Card, Notice, Switch, useToast } from '../ui';

// A small demo catalog used when previewing in a plain browser.
const DEMO_STARTUP: StartupEntry[] = [
  { name: 'Microsoft OneDrive', command: 'C:\\Program Files\\Microsoft OneDrive\\OneDrive.exe /background', source: 'Registry (HKCU Run)', enabled: true },
  { name: 'Microsoft Teams', command: 'C:\\Program Files\\WindowsApps\\MSTeams /background', source: 'Registry (HKCU Run)', enabled: false },
  { name: 'Spotify', command: 'C:\\Users\\you\\AppData\\Roaming\\Spotify\\Spotify.exe --autostart', source: 'Registry (HKCU Run)', enabled: true },
  { name: 'Discord', command: 'C:\\Users\\you\\AppData\\Local\\Discord\\Update.exe --processStart Discord.exe', source: 'Registry (HKCU Run)', enabled: true },
  { name: 'Steam', command: 'C:\\Program Files (x86)\\Steam\\steam.exe -silent', source: 'Registry (HKCU Run)', enabled: false },
];

export function Startup() {
  const { demo } = useData();
  const toast = useToast();
  const [entries, setEntries] = useState<StartupEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (demo) {
        setEntries(DEMO_STARTUP);
      } else {
        const list = await api.listStartup();
        setEntries(list);
      }
    } catch (e) {
      console.error(e);
      toast('Could not read startup entries', 'bad');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);

  const flip = async (entry: StartupEntry, enabled: boolean) => {
    setEntries((prev) => prev.map((e) => (e.name === entry.name ? { ...e, enabled } : e)));
    if (demo) {
      toast('Preview only — changes are not saved in the browser preview', '');
      return;
    }
    try {
      await api.setStartupEnabled(entry.name, enabled);
      toast(`${entry.name} ${enabled ? 'enabled' : 'disabled'} at startup`, 'good');
    } catch (e) {
      setEntries((prev) => prev.map((e) => (e.name === entry.name ? { ...e, enabled: !enabled } : e)));
      toast(String(e), 'bad');
    }
  };

  const enabledCount = entries.filter((e) => e.enabled).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Performance</div>
          <h1>Startup apps</h1>
          <p>See everything Windows launches when you sign in, and turn entries on or off. Disabling an entry is reversible and does not uninstall the app.</p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => void load()}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn" onClick={() => { void api.launchWindowsSettings('apps').catch(() => toast('Open Settings → Apps → Startup', '')); }}>
            <Settings size={14} /> Windows startup settings
          </button>
        </div>
      </div>

      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}><Rocket size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Entries</div>
              <div style={{ fontSize: 19, fontWeight: 700 }}>{entries.length}</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--good-soft)', color: 'var(--good)', display: 'grid', placeItems: 'center' }}><Power size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Enabled at login</div>
              <div style={{ fontSize: 19, fontWeight: 700 }}>{enabledCount}</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--info-soft)', color: 'var(--info)', display: 'grid', placeItems: 'center' }}><Info size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Where from</div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>HKCU · HKLM · Startup folder</div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Startup entries" icon={<Power size={15} />} sub="Toggle off anything you do not need at sign-in">
        {loading ? (
          <div className="empty"><span className="spin" /> Reading startup entries…</div>
        ) : entries.length === 0 ? (
          <div className="empty">No startup entries found.</div>
        ) : (
          <div className="list">
            {entries.map((e) => (
              <div className="list-item" key={`${e.source}-${e.name}`}>
                <div className={`sicon ${e.enabled ? 'good' : ''}`}><Rocket size={15} /></div>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{e.name}</div>
                  <div className="muted mono" style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={e.command}>{e.command}</div>
                  <div className="faint" style={{ fontSize: 11, marginTop: 2 }}>{e.source}</div>
                </div>
                <Switch checked={e.enabled} onChange={(v) => void flip(e, v)} title={e.enabled ? 'Disable at startup' : 'Enable at startup'} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <div style={{ marginTop: 16 }}>
        <Notice>
          <Info size={14} /> Disabling an entry moves it to Windows' own StartupApproved state — fully reversible here or in Windows Settings → Apps → Startup. Vantage Free never deletes the app.
        </Notice>
      </div>
    </div>
  );
}
