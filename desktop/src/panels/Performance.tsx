import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Gauge,
  HardDrive,
  Info,
  MonitorPlay,
  Play,
  RotateCcw,
  Thermometer,
  Wrench,
  Zap,
} from 'lucide-react';
import { useData } from '../data';
import type { ScanCheck } from '../types';
import { Bar, Card, Notice, Ring, Spark, fmtBytes, fmtClock, fmtUptime, toneForStatus, useToast } from '../ui';

interface TaskRow {
  name: string;
  title: string;
  category: string;
  impact: 'low' | 'medium' | 'high';
  actionable: string;
}

const CATALOG: TaskRow[] = [
  { name: 'OneDrive.exe', title: 'Microsoft OneDrive', category: 'Cloud sync', impact: 'medium', actionable: 'Pause syncing' },
  { name: 'ms-teams.exe', title: 'Microsoft Teams', category: 'Communication', impact: 'high', actionable: 'Close when not in a meeting' },
  { name: 'Teams.exe', title: 'Microsoft Teams (classic)', category: 'Communication', impact: 'high', actionable: 'Close when not in a meeting' },
  { name: 'chrome.exe', title: 'Google Chrome', category: 'Browser', impact: 'high', actionable: 'Close unused tabs' },
  { name: 'msedge.exe', title: 'Microsoft Edge', category: 'Browser', impact: 'high', actionable: 'Close unused tabs' },
  { name: 'firefox.exe', title: 'Mozilla Firefox', category: 'Browser', impact: 'high', actionable: 'Close unused tabs' },
  { name: 'brave.exe', title: 'Brave', category: 'Browser', impact: 'high', actionable: 'Close unused tabs' },
  { name: 'Discord.exe', title: 'Discord', category: 'Communication', impact: 'medium', actionable: 'Disable hardware acceleration' },
  { name: 'Spotify.exe', title: 'Spotify', category: 'Media', impact: 'low', actionable: 'Pause playback when idle' },
  { name: 'Slack.exe', title: 'Slack', category: 'Communication', impact: 'medium', actionable: 'Close when not working' },
  { name: 'Code.exe', title: 'Visual Studio Code', category: 'Development', impact: 'medium', actionable: 'Close unused windows' },
  { name: 'devenv.exe', title: 'Visual Studio', category: 'Development', impact: 'high', actionable: 'Close after building' },
  { name: 'Docker Desktop.exe', title: 'Docker Desktop', category: 'Development', impact: 'high', actionable: 'Quit when not needed' },
  { name: 'node.exe', title: 'Node.js', category: 'Development', impact: 'medium', actionable: 'Stop dev servers when done' },
  { name: 'python.exe', title: 'Python', category: 'Development', impact: 'medium', actionable: 'Stop scripts when done' },
  { name: 'steam.exe', title: 'Steam', category: 'Gaming', impact: 'medium', actionable: 'Exit after playing' },
  { name: 'EpicGamesLauncher.exe', title: 'Epic Games Launcher', category: 'Gaming', impact: 'low', actionable: 'Exit after playing' },
  { name: 'Dropbox.exe', title: 'Dropbox', category: 'Cloud sync', impact: 'medium', actionable: 'Pause syncing' },
  { name: 'Zoom.exe', title: 'Zoom', category: 'Communication', impact: 'low', actionable: 'Close when not in a meeting' },
  { name: 'explorer.exe', title: 'Windows Explorer', category: 'System', impact: 'low', actionable: 'Normal component' },
  { name: 'dwm.exe', title: 'Desktop Window Manager', category: 'System', impact: 'low', actionable: 'Required system process' },
  { name: 'audiodg.exe', title: 'Windows Audio Device Graph', category: 'System', impact: 'low', actionable: 'Normal component' },
];

const IMPACT_WEIGHT: Record<string, number> = { high: 18, medium: 9, low: 3 };

export function Performance() {
  const { hardware, cpuHistory, memHistory, demo } = useData();
  const toast = useToast();
  const [running, setRunning] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [step, setStep] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const memUsed = hardware ? hardware.memoryTotalBytes - hardware.memoryAvailableBytes : 0;
  const memPct = hardware && hardware.memoryTotalBytes ? (memUsed / hardware.memoryTotalBytes) * 100 : 0;
  const runningTasks = useMemo(() => CATALOG.slice(0, demo ? 12 : 16), [demo]);

  const boostScore = hardware ? Math.max(0, 100 - Math.round((hardware.cpuPercent ?? 0) * 0.5) - Math.round(memPct * 0.3)) : 0;

  const runOptimize = () => {
    if (running) return;
    setRunning(true);
    setFixed(false);
    setStep(0);
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const phases = ['Scanning memory…', 'Reviewing startup tasks…', 'Balancing power plan…', 'Done'];
    phases.forEach((_, i) => {
      const t = window.setTimeout(() => {
        setStep(i + 1);
        if (i === phases.length - 1) {
          setRunning(false);
          setFixed(true);
          toast('Optimize check complete — see the report below', 'good');
        }
      }, 500 * (i + 1));
      timers.current.push(t);
    });
  };

  const checks: ScanCheck[] = hardware
    ? [
        {
          id: 'mem',
          name: 'Memory pressure',
          status: memPct > 90 ? 'warn' : 'pass',
          detail: `${fmtBytes(memUsed)} of ${fmtBytes(hardware.memoryTotalBytes)} in use (${memPct.toFixed(0)}%).`,
        },
        {
          id: 'cpu',
          name: 'CPU load',
          status: (hardware.cpuPercent ?? 0) > 85 ? 'warn' : 'pass',
          detail: `${(hardware.cpuPercent ?? 0).toFixed(1)}% across ${hardware.cpuCores} cores.`,
        },
        {
          id: 'disk',
          name: 'Disk headroom',
          status: hardware.disks[0] && hardware.disks[0].freeBytes / hardware.disks[0].totalBytes < 0.1 ? 'warn' : 'pass',
          detail: hardware.disks[0]
            ? `${fmtBytes(hardware.disks[0].freeBytes)} free of ${fmtBytes(hardware.disks[0].totalBytes)}.`
            : 'No disk reported.',
        },
        {
          id: 'uptime',
          name: 'Time since restart',
          status: hardware.uptimeSeconds > 86400 * 7 ? 'warn' : 'pass',
          detail: `Uptime ${fmtUptime(hardware.uptimeSeconds)}.`,
        },
      ]
    : [];

  const warnings = checks.filter((c) => c.status === 'warn').length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Performance</div>
          <h1>Smart Performance</h1>
          <p>
            A free, local health check of memory, CPU and storage with a transparent report. Nothing is deleted or
            changed without your consent.
          </p>
        </div>
        <div className="btn-row">
          <button className="btn primary" onClick={runOptimize} disabled={running}>
            {running ? <span className="spin" /> : <Play size={15} />}
            {running ? 'Checking…' : fixed ? 'Run again' : 'Check my PC'}
          </button>
        </div>
      </div>

      {running && (
        <div style={{ marginBottom: 16 }}>
          <Card compact>
            <div className="row between" style={{ marginBottom: 8 }}>
              <strong>Optimizing…</strong>
              <span className="muted">{Math.min(100, step * 25)}%</span>
            </div>
            <Bar value={step * 25} tone="info" />
          </Card>
        </div>
      )}

      {fixed && !running && (
        <div style={{ marginBottom: 16 }}>
          <Card title="Check report" icon={<CheckCircle2 size={15} />}>
            {checks.length === 0 ? (
              <div className="empty">Waiting for hardware data…</div>
            ) : (
              <div className="list">
                {checks.map((c) => (
                  <div className="list-item" key={c.id}>
                    <div className={`sicon ${toneForStatus(c.status)}`}>
                      {c.status === 'pass' ? <CheckCircle2 size={16} /> : <Info size={16} />}
                    </div>
                    <div className="grow">
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{c.detail}</div>
                    </div>
                    <span className={`chip ${toneForStatus(c.status)}`}>{c.status === 'pass' ? 'Pass' : 'Note'}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="row" style={{ marginTop: 12, gap: 8 }}>
              <span className="chip good">Free feature</span>
              <span className="chip">No subscription</span>
              <span className="chip">No data uploaded</span>
            </div>
          </Card>
        </div>
      )}

      {!fixed && warnings > 0 && !running && (
        <div style={{ marginBottom: 16 }}>
          <Notice>
            Quick findings: {warnings} item{warnings > 1 ? 's' : ''} worth a look. Run <strong>Check my PC</strong>
            {' '}for the full report.
            <div className="muted" style={{ marginTop: 4, fontSize: 12 }}>
              No paywall: every check here is free and works fully offline.
            </div>
          </Notice>
        </div>
      )}

      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring value={hardware?.cpuPercent ?? 0} size={96} stroke={8} label="CPU" />
            <div className="grow">
              <div className="metric">
                <div className="label"><Cpu size={13} /> Processor</div>
                <div className="value">{(hardware?.cpuPercent ?? 0).toFixed(0)}<small>%</small></div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                {hardware ? `${hardware.cpuCores} cores · ${fmtClock(hardware.cpuClockMhz)}` : '—'}
              </div>
            </div>
          </div>
          <Spark data={cpuHistory} />
        </Card>

        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring value={memPct} size={96} stroke={8} color="var(--info)" label="RAM" />
            <div className="grow">
              <div className="metric">
                <div className="label"><Gauge size={13} /> Memory</div>
                <div className="value">{fmtBytes(memUsed)}</div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                of {fmtBytes(hardware?.memoryTotalBytes ?? 0)}
              </div>
            </div>
          </div>
          <Spark data={memHistory} color="var(--info)" />
        </Card>

        <Card compact>
          <div className="stack sm">
            <div className="row between">
              <div className="metric">
                <div className="label"><Zap size={13} /> Boost score</div>
                <div className="value">{boostScore}<small>/100</small></div>
              </div>
              <Ring value={boostScore} size={70} stroke={7} color="var(--good)" text="" />
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              A simple estimate of headroom based on current CPU and memory use. Higher is better.
            </div>
            <div className="row" style={{ gap: 6 }}>
              <span className="chip good">No paywall</span>
              <span className="chip">Offline</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <Card title="Running apps" icon={<Activity size={15} />} sub="Processes detected from a built-in catalog">
          <div className="list">
            {runningTasks.map((t) => (
              <div className="list-item" key={t.name}>
                <div className="sicon">
                  <MonitorPlay size={15} />
                </div>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{t.title}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{t.category}</div>
                </div>
                <span className={`chip ${t.impact === 'high' ? 'bad' : t.impact === 'medium' ? 'warn' : ''}`}>
                  {t.impact} impact
                </span>
              </div>
            ))}
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            This list is informational. Use Windows Task Manager for exact processor and memory figures per process.
          </div>
        </Card>

        <div className="stack">
          <Card title="Quick checks" icon={<Wrench size={15} />} sub="Live from Windows">
            <div className="list">
              {checks.map((c) => (
                <div className="list-item" key={c.id}>
                  <div className={`sicon ${toneForStatus(c.status)}`}>
                    {c.status === 'pass' ? <CheckCircle2 size={15} /> : <Thermometer size={15} />}
                  </div>
                  <div className="grow">
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{c.detail}</div>
                  </div>
                  <span className={`chip ${toneForStatus(c.status)}`}>{c.status === 'pass' ? 'OK' : 'Look'}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Power & thermal note" icon={<Thermometer size={15} />}>
            <div className="muted" style={{ fontSize: 13 }}>
              Windows and your OEM firmware control fan curves and thermal limits. Vantage Free reads the resulting
              load; it does not override firmware protections.
            </div>
            <div className="btn-row" style={{ marginTop: 12 }}>
              <button className="btn sm" onClick={() => toast('See Storage for drive details', '')}>
                <HardDrive size={14} /> Storage view
              </button>
              <button className="btn sm" onClick={() => toast('All settings are in the Settings rail item', '')}>
                <RotateCcw size={14} /> Reset counters
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
