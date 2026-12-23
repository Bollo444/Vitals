import React, { useState } from 'react';
import {
  Brush,
  Eraser,
  Gauge,
  Info,
  Keyboard,
  MemoryStick,
  Monitor,
  Power,
  Settings,
  Shield,
  Sparkles,
  Volume2,
  Wrench,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import type { CleanResult } from '../api';
import { useData } from '../data';
import { Card, KV, Notice, Ring, useToast } from '../ui';

const QUICK_SETTINGS: { page: string; title: string; desc: string; icon: React.ReactNode }[] = [
  { page: 'display', title: 'Display', desc: 'Resolution, scaling, night light, HDR', icon: <Monitor size={16} /> },
  { page: 'sound', title: 'Sound', desc: 'Output device, volume, enhancements', icon: <Volume2 size={16} /> },
  { page: 'bluetooth', title: 'Bluetooth', desc: 'Pair and manage devices', icon: <Zap size={16} /> },
  { page: 'wifi', title: 'Wi-Fi', desc: 'Networks, metered connection, random MAC', icon: <Gauge size={16} /> },
  { page: 'power', title: 'Power & sleep', desc: 'Power mode, sleep timeouts, lid action', icon: <Power size={16} /> },
  { page: 'mouse', title: 'Touchpad & mouse', desc: 'Gesture toggles, sensitivity, scroll direction', icon: <Keyboard size={16} /> },
  { page: 'keyboard', title: 'Typing', desc: 'Keyboard, input methods, suggestions', icon: <Keyboard size={16} /> },
  { page: 'privacy', title: 'Privacy', desc: 'Permissions, telemetry, activity', icon: <Shield size={16} /> },
];

export function Utilities() {
  const { demo, refreshFast, hardware } = useData();
  const toast = useToast();
  const [cleaning, setCleaning] = useState(false);
  const [result, setResult] = useState<CleanResult | null>(null);

  const runClean = async () => {
    if (cleaning) return;
    setCleaning(true);
    try {
      const r = demo
        ? await new Promise<CleanResult>((res) =>
            setTimeout(
              () =>
                res({
                  beforeMb: 7840,
                  afterMb: 7412,
                  workingSetTrimmed: 0,
                  processesTrimmed: 37,
                  note: 'Working sets trimmed for 37 user processes. No process was closed.',
                }),
              700,
            ),
          )
        : await api.cleanMemory();
      setResult(r);
      await refreshFast();
      toast(`Trimmed ${r.processesTrimmed} processes`, 'good');
    } catch (e) {
      toast(String(e), 'bad');
    } finally {
      setCleaning(false);
    }
  };

  const memUsedPct = hardware && hardware.memoryTotalBytes
    ? ((hardware.memoryTotalBytes - hardware.memoryAvailableBytes) / hardware.memoryTotalBytes) * 100
    : 0;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Tools</div>
          <h1>Utilities</h1>
          <p>Free system helpers: memory cleaner, file cleanup guidance, on-screen indicators and shortcuts to the Windows pages that hold the rest.</p>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card  title="Memory cleaner" icon={<MemoryStick size={15} />} sub="Frees unused working-set pages — safe, standard Windows behaviour">
          <div className="row" style={{ gap: 16 }}>
            <Ring value={memUsedPct} size={92} stroke={8} color={memUsedPct > 90 ? 'var(--bad)' : 'var(--info)'} label="Used" />
            <div className="grow">
              <div className="big" style={{ fontSize: 22 }}>
                {result ? `${result.afterMb.toLocaleString()} MB` : `${Math.round(memUsedPct)}%`}
                <small>{result ? 'in use now' : 'RAM used'}</small>
              </div>
              <div className="muted" style={{ fontSize: 12.5 }}>
                {result
                  ? `Before: ${result.beforeMb.toLocaleString()} MB · ${result.processesTrimmed} processes trimmed`
                  : 'Trim needless working-set pages without closing apps or losing work.'}
              </div>
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button className="btn primary" onClick={runClean} disabled={cleaning}>
                  {cleaning ? <span className="spin" /> : <Eraser size={15} />}
                  {cleaning ? 'Cleaning…' : 'Clean memory'}
                </button>
                {result && <span className="chip good">Done</span>}
              </div>
            </div>
          </div>
          {result && (
            <div style={{ marginTop: 12 }}>
              <KV k="Before" v={`${result.beforeMb.toLocaleString()} MB`} />
              <KV k="After" v={`${result.afterMb.toLocaleString()} MB`} />
            </div>
          )}
          <Notice>
            <Info size={14} /> Windows pauses apps that use the most memory and reloads them on demand. Vantage Free trims working sets with the documented Windows API — no process is killed and nothing is lost.
          </Notice>
        </Card>

        <Card title="File cleaner" icon={<Brush size={15} />} sub="Space you can reclaim safely">
          <div className="list">
            <FileRow
              title="Temporary files"
              desc="Clear %TEMP% and Windows Temp"
              onClick={() => { void api.launchWindowsSettings('storage').catch(() => toast('Open Settings → System → Storage → Temporary files', '')); }}
            />
            <FileRow
              title="Storage Sense"
              desc="Automatic cleanup of temp files and recycle bin"
              onClick={() => { void api.launchWindowsSettings('storage').catch(() => toast('Open Settings → System → Storage', '')); }}
            />
            <FileRow
              title="Previous Windows versions"
              desc="Windows.old can be reclaimed from Storage Settings"
              onClick={() => { void api.launchWindowsSettings('storage').catch(() => toast('Open Settings → System → Storage', '')); }}
            />
            <FileRow
              title="Disk Cleanup"
              desc="Built-in tool for system file cleanup"
              onClick={() => toast('Search for “Disk Cleanup” in Start', '')}
            />
          </div>
        </Card>
      </div>

      <Card title="On-screen & quick settings" icon={<Wrench size={15} />} sub="Open the Windows page that owns each control — one click, no hunting" style={{ marginBottom: 16 }}>
        <div className="grid g4">
          {QUICK_SETTINGS.map((q) => (
            <button
              key={q.page}
              type="button"
              className="card tight"
              onClick={() => { void api.launchWindowsSettings(q.page).catch(() => toast(`Open Windows Settings → ${q.title}`, '')); }}
              style={{ display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'var(--text)', width: '100%' }}
            >
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}>
                {q.icon}
              </span>
              <span className="grow">
                <span style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>{q.title}</span>
                <span style={{ display: 'block', color: 'var(--text-2)', fontSize: 11.5 }}>{q.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid g3">
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}><Sparkles size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Registered startup apps</div>
              <div className="muted" style={{ fontSize: 12 }}>Manage what starts at sign-in</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--good-soft)', color: 'var(--good)', display: 'grid', placeItems: 'center' }}><Shield size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Windows tools</div>
              <div className="muted" style={{ fontSize: 12 }}>Every action is reversible</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--info-soft)', color: 'var(--info)', display: 'grid', placeItems: 'center' }}><Settings size={18} /></span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>No paywalls</div>
              <div className="muted" style={{ fontSize: 12 }}>Every feature, every time</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function FileRow({ title, desc, onClick }: { title: string; desc: string; onClick: () => void }) {
  return (
    <div className="list-item">
      <div className="sicon"><Brush size={15} /></div>
      <div className="grow">
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div className="muted" style={{ fontSize: 12 }}>{desc}</div>
      </div>
      <button className="btn ghost sm" onClick={onClick}>Open</button>
    </div>
  );
}
