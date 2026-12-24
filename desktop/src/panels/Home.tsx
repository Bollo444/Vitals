import React from 'react';
import {
  Activity,
  BatteryCharging,
  Bell,
  ChevronRight,
  Cpu,
  Download,
  Gauge,
  HardDrive,
  Network,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Wifi,
} from 'lucide-react';
import { useData } from '../data';
import type { PageId } from '../types';
import {
  BatteryGlyph,
  Bar,
  Card,
  KV,
  LaptopArt,
  Notice,
  Ring,
  Spark,
  fmtBytes,
  fmtClock,
  fmtMins,
  fmtUptime,
} from '../ui';

export function Home({ go }: { go: (p: PageId) => void }) {
  const { device, hardware, battery, network, updates, cpuHistory, memHistory, demo } = useData();

  if (!device || !hardware) {
    return (
      <div className="page">
        <div className="empty">
          <span className="spin" /> Loading device information…
        </div>
      </div>
    );
  }

  const memUsed = hardware.memoryTotalBytes - hardware.memoryAvailableBytes;
  const memPct = hardware.memoryTotalBytes ? (memUsed / hardware.memoryTotalBytes) * 100 : 0;
  const cpu = hardware.cpuPercent ?? 0;
  const disk = hardware.disks[0];
  const diskUsedPct = disk ? ((disk.totalBytes - disk.freeBytes) / disk.totalBytes) * 100 : 0;
  const battPct = battery?.percent ?? 0;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Overview</div>
          <h1>Good {greeting()} - {device.family || device.model}</h1>
          <p>
            Everything about your device at a glance. No account, no subscription, no paywalls - all features
            are unlocked and nothing leaves this PC.
          </p>
        </div>
        {demo && <span className="chip accent">Preview data (no desktop bridge)</span>}
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        {/* Device hero */}
        <Card>
          <div className="device-hero">
            <LaptopArt />
            <div className="grow">
              <div className="row between">
                <div>
                  <h2>{device.family || device.model}</h2>
                  <div className="sub">
                    {device.manufacturer} · {device.model} · {device.enclosureType}
                  </div>
                </div>
                <button className="btn sm" onClick={() => go('device')}>
                  Device details <ChevronRight size={14} />
                </button>
              </div>
              <div className="kv">
                <KV k="Serial number" v={device.serial || '-'} copy={device.serial} />
                <KV k="Product number" v={device.machineTypeModel || '-'} copy={device.machineTypeModel} />
                <KV k="BIOS version" v={device.biosVersion || '-'} copy={device.biosVersion} />
                <KV k="Operating system" v={`${device.osName} ${device.osVersion} (${device.osBuild})`} />
              </div>
              <div className="row wrap" style={{ marginTop: 12, gap: 8 }}>
                {device.isLenovo && <span className="chip good">Lenovo device</span>}
                <span className="chip">{device.processor.split('@')[0].trim()}</span>
                <span className="chip">{fmtBytes(device.totalMemoryBytes)} RAM</span>
                <span className="chip">{device.logicalProcessors} logical cores</span>
                {device.secureBoot === true && (
                  <span className="chip good">
                    <ShieldCheck size={12} /> Secure Boot on
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Battery card */}
        <Card
          title="Battery"
          icon={<BatteryCharging size={15} />}
          action={
            <button className="btn ghost sm" onClick={() => go('battery')}>
              Details <ChevronRight size={13} />
            </button>
          }
        >
          {battery?.present ? (
            <>
              <div className="battery-face">
                <BatteryGlyph percent={battPct} charging={!!battery.charging} />
                <div>
                  <div className="big">
                    {battPct}
                    <small>%</small>
                  </div>
                  <div className="muted" style={{ fontSize: 12.5, textTransform: 'capitalize' }}>
                    {battery.status}
                    {battery.acOnline ? ' · plugged in' : ' · on battery'}
                  </div>
                </div>
                <div className="grow" style={{ textAlign: 'right' }}>
                  {battery.healthPercent !== null && (
                    <span className={`chip ${battery.healthPercent >= 80 ? 'good' : 'warn'}`}>
                      Health {battery.healthPercent.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
              <div className="row between" style={{ marginTop: 14, fontSize: 12.5 }}>
                <span className="muted">Time remaining</span>
                <strong>{fmtMins(battery.estimatedRemainingMinutes)}</strong>
              </div>
              <div className="row between" style={{ marginTop: 6, fontSize: 12.5 }}>
                <span className="muted">Cycle count</span>
                <strong>{battery.cycleCount ?? '-'}</strong>
              </div>
              <div className="row between" style={{ marginTop: 6, fontSize: 12.5 }}>
                <span className="muted">Full charge capacity</span>
                <strong>
                  {fmtBytes((battery.fullChargeCapacityMwh ?? 0) * 3600)} / {fmtBytes((battery.designCapacityMwh ?? 0) * 3600)}
                </strong>
              </div>
            </>
          ) : (
            <div className="empty">No battery detected.</div>
          )}
        </Card>
      </div>

      {/* Live metrics */}
      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring value={cpu} size={84} stroke={8} color={cpu > 85 ? 'var(--bad)' : 'var(--accent)'} label="CPU" />
            <div className="grow">
              <div className="metric">
                <div className="label">
                  <Cpu size={13} /> Processor
                </div>
                <div className="value">
                  {cpu.toFixed(0)}
                  <small>%</small>
                </div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                {fmtClock(hardware.cpuClockMhz)} · {hardware.cpuCores} cores
              </div>
            </div>
          </div>
          <Spark data={cpuHistory} color="var(--accent)" />
          <div className="muted" style={{ fontSize: 11.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {hardware.cpuName.split('@')[0].trim()}
          </div>
        </Card>

        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring
              value={memPct}
              size={84}
              stroke={8}
              color={memPct > 90 ? 'var(--bad)' : 'var(--info)'}
              label="Memory"
              text={`${memPct.toFixed(0)}%`}
            />
            <div className="grow">
              <div className="metric">
                <div className="label">
                  <Gauge size={13} /> Memory
                </div>
                <div className="value">
                  {fmtBytes(memUsed)}
                  <small>used</small>
                </div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                {fmtBytes(hardware.memoryAvailableBytes)} available of {fmtBytes(hardware.memoryTotalBytes)}
              </div>
            </div>
          </div>
          <Spark data={memHistory} color="var(--info)" />
          <div className="muted" style={{ fontSize: 11.5 }}>
            {hardware.memoryTotalBytes >= 1024 ** 3 ? `${(hardware.memoryTotalBytes / 1024 ** 3).toFixed(0)} GB RAM` : ''}
          </div>
        </Card>

        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring
              value={diskUsedPct}
              size={84}
              stroke={8}
              color={diskUsedPct > 90 ? 'var(--bad)' : 'var(--good)'}
              label="Storage"
              text={`${diskUsedPct.toFixed(0)}%`}
            />
            <div className="grow">
              <div className="metric">
                <div className="label">
                  <HardDrive size={13} /> Storage
                </div>
                <div className="value">
                  {fmtBytes(disk?.freeBytes ?? 0)}
                  <small>free</small>
                </div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                {disk ? `${disk.fileSystem} · ${disk.mount}` : 'No disk reported'}
              </div>
            </div>
          </div>
          <div style={{ height: 12 }} />
          <Bar value={diskUsedPct} tone={diskUsedPct > 90 ? 'bad' : 'good'} />
          <div className="row between muted" style={{ marginTop: 8, fontSize: 11.5 }}>
            <span>{disk?.name ?? 'Disk'}</span>
            <span>{fmtBytes(disk?.totalBytes ?? 0)} total</span>
          </div>
        </Card>

        <Card compact>
          <div className="row" style={{ gap: 14 }}>
            <Ring
              value={network?.signalPercent ?? (network?.connected ? 100 : 0)}
              size={84}
              stroke={8}
              color={network?.connected ? 'var(--good)' : 'var(--text-3)'}
              label="Wi-Fi"
              text={network?.connected ? 'On' : 'Off'}
            />
            <div className="grow">
              <div className="metric">
                <div className="label">
                  <Network size={13} /> Network
                </div>
                <div className="value" style={{ fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={network?.ssid || network?.interface || ''}>
                  {network?.ssid || network?.interface || (network?.connected ? 'Connected' : 'Disconnected')}
                </div>
              </div>
              <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
                {network?.adapters?.find((a) => a.connected)?.linkSpeedMbps
                  ? `${network.adapters.find((a) => a.connected)!.linkSpeedMbps} Mbps`
                  : network?.connected
                    ? 'Active connection'
                    : 'Not connected'}
              </div>
            </div>
          </div>
          <div style={{ height: 12 }} />
          <div className="row between" style={{ fontSize: 12 }}>
            <span className="muted">
              <Wifi size={12} style={{ verticalAlign: '-2px' }} /> {network?.security || 'Network'}
            </span>
            <button className="btn ghost sm" onClick={() => go('network')}>
              Details
            </button>
          </div>
        </Card>
      </div>

      {/* Status strip */}
      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Card
          title="System update"
          icon={<Download size={15} />}
          action={
            <button className="btn ghost sm" onClick={() => go('updates')}>
              Open <ChevronRight size={13} />
            </button>
          }
        >
          <div className="row between">
            <div>
              <div className="big" style={{ fontSize: 18 }}>
                {updates?.pendingReboot ? 'Restart needed' : 'Up to date'}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                {updates ? `${updates.osName} ${updates.currentVersion} · build ${updates.build}` : '-'}
              </div>
            </div>
            <span className={`chip ${updates?.pendingReboot ? 'warn' : 'good'}`}>
              {updates?.pendingReboot ? 'Pending' : 'Current'}
            </span>
          </div>
          {updates?.lastInstalled && (
            <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
              Last installed: <strong>{updates.lastInstalled.hotfixId}</strong>{' '}
              {updates.lastInstalled.installedOn ? `on ${updates.lastInstalled.installedOn}` : ''}
            </div>
          )}
        </Card>

        <Card
          title="Security"
          icon={<ShieldCheck size={15} />}
          action={
            <button className="btn ghost sm" onClick={() => go('privacy')}>
              Open <ChevronRight size={13} />
            </button>
          }
        >
          <div className="row between">
            <div>
              <div className="big" style={{ fontSize: 18 }}>Privacy check</div>
              <div className="muted" style={{ fontSize: 12 }}>Review Windows telemetry & permissions</div>
            </div>
            <span className="chip good">Local only</span>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            Secure Boot: <strong>{device.secureBoot === null ? 'unknown' : device.secureBoot ? 'On' : 'Off'}</strong>
          </div>
        </Card>

        <Card
          title="System resources"
          icon={<Activity size={15} />}
          action={
            <button className="btn ghost sm" onClick={() => go('performance')}>
              Open <ChevronRight size={13} />
            </button>
          }
        >
          <div className="row between" style={{ marginBottom: 8 }}>
            <span className="muted" style={{ fontSize: 12.5 }}>CPU load</span>
            <strong>{cpu.toFixed(0)}%</strong>
          </div>
          <Bar value={cpu} tone={cpu > 85 ? 'bad' : ''} />
          <div className="row between" style={{ marginTop: 10, marginBottom: 8 }}>
            <span className="muted" style={{ fontSize: 12.5 }}>Memory</span>
            <strong>{memPct.toFixed(0)}%</strong>
          </div>
          <Bar value={memPct} tone={memPct > 90 ? 'bad' : 'info'} />
          <div className="faint" style={{ fontSize: 11.5, marginTop: 10 }}>
            Uptime {fmtUptime(hardware.uptimeSeconds)} · {hardware.gpu.map((g) => g.name).join(', ') || 'No GPU'}
          </div>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid g4">
        <QuickAction
          icon={<Sparkles size={18} />}
          title="AI Assistant"
          desc="Ask about this PC (bring your own key)"
          onClick={() => go('ai')}
        />
        <QuickAction
          icon={<Thermometer size={18} />}
          title="Hardware diagnostics"
          desc="Run a local health scan"
          onClick={() => go('diagnostics')}
        />
        <QuickAction
          icon={<Gauge size={18} />}
          title="Smart performance"
          desc="See what's using resources"
          onClick={() => go('performance')}
        />
        <QuickAction
          icon={<Bell size={18} />}
          title="Startup apps"
          desc="Manage what runs at login"
          onClick={() => go('startup')}
        />
        <QuickAction
          icon={<RefreshCw size={18} />}
          title="System tools"
          desc="Cleanup, OSD, reset helpers"
          onClick={() => go('utilities')}
        />
      </div>

      {battery?.present && battery.healthPercent !== null && battery.healthPercent < 80 && (
        <div style={{ marginTop: 16 }}>
          <Notice tone="warn">
            Your battery is at <strong>{battery.healthPercent.toFixed(1)}%</strong> of its design capacity after{' '}
            {battery.cycleCount ?? '-'} cycles. Tip: keep it between 20–80% and avoid long full-charge periods to slow
            further wear.
          </Notice>
        </div>
      )}
    </div>
  );
}

function QuickAction({
  icon,
  title,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="card tight"
      onClick={onClick}
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        textAlign: 'left',
        cursor: 'pointer',
        font: 'inherit',
        color: 'var(--text)',
        width: '100%',
      }}
    >
      <span
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: 'var(--accent-soft)',
          color: 'var(--accent)',
          display: 'grid',
          placeItems: 'center',
          flex: 'none',
        }}
      >
        {icon}
      </span>
      <span className="grow">
        <span style={{ display: 'block', fontWeight: 700, fontSize: 13.5 }}>{title}</span>
        <span style={{ display: 'block', color: 'var(--text-2)', fontSize: 12 }}>{desc}</span>
      </span>
      <ChevronRight size={16} color="var(--text-3)" />
    </button>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}
