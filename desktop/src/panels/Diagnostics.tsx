import React, { useState } from 'react';
import {
  Activity,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  HardDrive,
  Info,
  Monitor,
  Play,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  TriangleAlert,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import * as demo from '../demo';
import { useData } from '../data';
import type { ScanCheck, ScanReport } from '../types';
import { Card, KV, Notice, Ring, fmtBytes, fmtClock, fmtUptime, useToast } from '../ui';
import { Thermal } from './Thermal';

const iconFor = (id: string) => {
  if (id.startsWith('battery')) return <BatteryCharging size={16} />;
  if (id === 'cpu') return <Cpu size={16} />;
  if (id === 'memory') return <Activity size={16} />;
  if (id === 'storage') return <HardDrive size={16} />;
  if (id === 'gpu') return <Monitor size={16} />;
  return <Stethoscope size={16} />;
};

const statusIcon = (s: string) =>
  s === 'pass' ? <CheckCircle2 size={16} /> : s === 'warn' ? <TriangleAlert size={16} /> : <XCircle size={16} />;

export function Diagnostics() {
  const { demo: isDemo, device, hardware, battery } = useData();
  const toast = useToast();
  const [report, setReport] = useState<ScanReport | null>(isDemo ? demo.demoScan : null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    if (running) return;
    setRunning(true);
    try {
      const r = isDemo ? await new Promise<ScanReport>((res) => setTimeout(() => res(demo.demoScan), 900)) : await api.runScan();
      setReport(r);
      toast('Hardware scan complete', 'good');
    } catch (e) {
      toast(`Scan failed: ${String(e)}`, 'bad');
    } finally {
      setRunning(false);
    }
  };

  const checks = report?.checks ?? [];
  const overallTone = report?.overall === 'pass' ? 'good' : report?.overall === 'warn' ? 'warn' : report ? 'bad' : '';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Device diagnostics</div>
          <h1>Hardware scan</h1>
          <p>
            A quick, non-destructive health check of battery, memory, storage, processor and graphics. Runs entirely on
            this PC and never uploads anything.
          </p>
        </div>
        <div className="btn-row">
          <button className="btn primary" onClick={run} disabled={running}>
            {running ? <span className="spin" /> : <Play size={15} />}
            {running ? 'Scanning…' : report ? 'Scan again' : 'Run scan'}
          </button>
        </div>
      </div>

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <SummaryTile
          icon={<CheckCircle2 size={18} />}
          label="Checks passed"
          value={report ? String(report.passed) : '—'}
          tone="good"
        />
        <SummaryTile
          icon={<TriangleAlert size={18} />}
          label="Warnings"
          value={report ? String(report.warnings) : '—'}
          tone={report && report.warnings > 0 ? 'warn' : ''}
        />
        <SummaryTile
          icon={<XCircle size={18} />}
          label="Failures"
          value={report ? String(report.failed) : '—'}
          tone={report && report.failed > 0 ? 'bad' : ''}
        />
        <SummaryTile
          icon={<ShieldCheck size={18} />}
          label="Overall"
          value={report ? (report.overall === 'pass' ? 'Healthy' : report.overall === 'warn' ? 'Review' : 'Attention') : 'Not run'}
          tone={overallTone}
        />
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card title="Scan results" icon={<Stethoscope size={15} />} sub="Each check shows exactly what was measured">
          {checks.length === 0 ? (
            <div className="empty">Run a scan to check your hardware health.</div>
          ) : (
            <div className="list">
              {checks.map((c: ScanCheck) => (
                <div className="list-item" key={c.id}>
                  <div className={`sicon ${c.status === 'pass' ? 'good' : c.status === 'warn' ? 'warn' : 'bad'}`}>
                    {statusIcon(c.status)}
                  </div>
                  <div className="grow">
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{c.detail}</div>
                  </div>
                  <span className={`chip ${c.status === 'pass' ? 'good' : c.status === 'warn' ? 'warn' : 'bad'}`}>
                    {c.status === 'pass' ? 'Pass' : c.status === 'warn' ? 'Review' : 'Fail'}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="row wrap" style={{ marginTop: 12, gap: 6 }}>
            <span className="chip good">Free diagnostics</span>
            <span className="chip">Offline</span>
            <span className="chip">Non-destructive</span>
          </div>
        </Card>

        <div className="stack">
          <Card title="Snapshot" icon={<Info size={15} />}>
            <div className="kv">
              <KV k="Device" v={device?.family || '—'} />
              <KV k="Processor" v={device?.processor.split('@')[0].trim() || '—'} />
              <KV k="Clock" v={fmtClock(hardware?.cpuClockMhz)} />
              <KV k="Cores" v={String(device?.logicalProcessors ?? '—')} />
              <KV k="Memory" v={hardware ? `${fmtBytes(hardware.memoryTotalBytes - hardware.memoryAvailableBytes)} / ${fmtBytes(hardware.memoryTotalBytes)}` : '—'} />
              <KV k="Uptime" v={fmtUptime(hardware?.uptimeSeconds)} />
              <KV k="Battery health" v={battery?.healthPercent !== null && battery?.healthPercent !== undefined ? `${battery.healthPercent.toFixed(1)}%` : '—'} />
            </div>
          </Card>
          <Card title="What this scan covers" icon={<ShieldCheck size={15} />}>
            <div className="list">
              <Row text="Battery design vs. full-charge capacity" />
              <Row text="Memory pressure and total installed RAM" />
              <Row text="Primary drive free space headroom" />
              <Row text="Processor load across logical cores" />
              <Row text="Active display adapter(s)" />
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
              It is a snapshot, not a stress test. Nothing is written to disk and no configuration changes.
            </div>
          </Card>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Thermal />
      </div>

      <Notice>
        <Info size={14} /> Full OEM diagnostics (vendor-specific stress tests, LED blink codes) live in firmware UEFI
        diagnostics or Lenovo's own tools. Vantage Free reads every thermal zone Windows exposes and, on Lenovo
        machines, drives the same firmware smart-fan mode switch Lenovo Vantage uses.
      </Notice>
    </div>
  );
}

function SummaryTile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: string }) {
  return (
    <Card compact>
      <div className="row" style={{ gap: 12 }}>
        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            display: 'grid',
            placeItems: 'center',
            flex: 'none',
            background: tone === 'good' ? 'var(--good-soft)' : tone === 'warn' ? 'var(--warn-soft)' : tone === 'bad' ? 'var(--bad-soft)' : 'var(--bg-soft)',
            color: tone === 'good' ? 'var(--good)' : tone === 'warn' ? 'var(--warn)' : tone === 'bad' ? 'var(--bad)' : 'var(--text-2)',
          }}
        >
          {icon}
        </span>
        <div className="grow">
          <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.3px' }}>{value}</div>
        </div>
      </div>
    </Card>
  );
}

function Row({ text }: { text: string }) {
  return (
    <div className="list-item" style={{ padding: '7px 0' }}>
      <div className="sicon good" style={{ width: 24, height: 24, borderRadius: 6 }}><CheckCircle2 size={13} /></div>
      <div className="grow" style={{ fontSize: 12.5 }}>{text}</div>
    </div>
  );
}

export const _unusedRing = Ring;
export const _unusedRefresh = RefreshCw;
