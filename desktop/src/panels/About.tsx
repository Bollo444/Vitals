import React from 'react';
import {
  BatteryCharging,
  Cpu,
  ExternalLink,
  HardDrive,
  Heart,
  Info,
  Laptop,
  Monitor,
  Network,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { useData } from '../data';
import type { PageId } from '../types';
import { Card, KV, Notice, fmtBytes, fmtClock } from '../ui';

export function About({ go }: { go: (p: PageId) => void }) {
  const { device, hardware } = useData();

  const features: { icon: React.ReactNode; title: string; desc: string; page: PageId }[] = [
    { icon: <Sparkles size={16} />, title: 'AI Assistant', desc: 'Ask about this PC — bring your own endpoint and key', page: 'ai' },
    { icon: <Laptop size={16} />, title: 'Device details', desc: 'Model, serial, BIOS, OS, copy-all summary', page: 'device' },
    { icon: <BatteryCharging size={16} />, title: 'Battery', desc: 'Live charge, health, cycles, capacity, tips', page: 'battery' },
    { icon: <Cpu size={16} />, title: 'Performance', desc: 'CPU/memory graphs, running apps, boost score', page: 'performance' },
    { icon: <HardDrive size={16} />, title: 'Storage', desc: 'Drive capacity, free space, cleanup guide', page: 'storage' },
    { icon: <Network size={16} />, title: 'Network', desc: 'Connection, adapters, link speed, MAC', page: 'network' },
    { icon: <Stethoscope size={16} />, title: 'Diagnostics', desc: 'Non-destructive hardware scan, thermal zones and Lenovo fan mode', page: 'diagnostics' },
    { icon: <Sparkles size={16} />, title: 'Windows Update', desc: 'Build, hotfix history, restart state', page: 'updates' },
    { icon: <ShieldCheck size={16} />, title: 'Privacy', desc: 'Telemetry and permission switches (reversible)', page: 'privacy' },
    { icon: <Wrench size={16} />, title: 'Utilities', desc: 'Memory cleaner, startup apps, quick settings', page: 'utilities' },
    { icon: <Monitor size={16} />, title: 'Settings', desc: 'Theme, refresh, notifications, startup', page: 'settings' },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">About</div>
          <h1>Vantage Free</h1>
          <p>A free, open, no-paywall companion for your Windows PC. Built as a clean-room alternative to Lenovo Vantage — every feature unlocked, nothing sent to the cloud.</p>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card>
          <div className="row" style={{ gap: 16 }}>
            <div style={{ width: 72, height: 72, borderRadius: 18, background: 'var(--accent)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
              <Heart size={34} fill="currentColor" strokeWidth={0} />
            </div>
            <div className="grow">
              <div className="row between">
                <div>
                  <div className="big" style={{ fontSize: 22 }}>Vantage Free <small>1.0.0</small></div>
                  <div className="muted" style={{ fontSize: 12.5 }}>Free · Open source · Offline-first · No account</div>
                </div>
                <span className="chip good">No paywalls</span>
              </div>
              <div className="kv" style={{ marginTop: 12 }}>
                <KV k="Cycle" v="Free forever" />
                <KV k="Account" v="None needed" />
                <KV k="Data collected" v="Zero" />
                <KV k="Internet required" v="No" />
              </div>
            </div>
          </div>
        </Card>

        <Card title="This PC" icon={<Info size={15} />}>
          {device && hardware ? (
            <div className="kv">
              <KV k="Model" v={device.family} />
              <KV k="Processor" v={device.processor.split('@')[0].trim()} />
              <KV k="Clock" v={fmtClock(hardware.cpuClockMhz)} />
              <KV k="Memory" v={fmtBytes(device.totalMemoryBytes)} />
              <KV k="OS" v={`${device.osName} ${device.osVersion}`} />
            </div>
          ) : (
            <div className="empty"><span className="spin" /> Loading…</div>
          )}
        </Card>
      </div>

      <Card title="Everything included — free" icon={<Sparkles size={15} />} sub="Click a feature to jump straight to it" style={{ marginBottom: 16 }}>
        <div className="grid g3">
          {features.map((f) => (
            <button
              key={f.page}
              type="button"
              className="card tight"
              onClick={() => go(f.page)}
              style={{ display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'var(--text)', width: '100%' }}
            >
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}>{f.icon}</span>
              <span className="grow">
                <span style={{ display: 'block', fontWeight: 700, fontSize: 13 }}>{f.title}</span>
                <span style={{ display: 'block', color: 'var(--text-2)', fontSize: 11.5 }}>{f.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Notice>
        <ExternalLink size={14} /> Vantage Free is not affiliated with or endorsed by Lenovo. "Lenovo Vantage" is a
        trademark of its owner; this app is an independent clean-room alternative. It reads the hardware and settings
        Windows exposes, and links to official Windows pages for anything vendor-specific.
      </Notice>
    </div>
  );
}
