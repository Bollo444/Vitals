import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Fan,
  Gauge,
  Info,
  RefreshCw,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import { api } from '../api';
import * as demo from '../demo';
import { useData } from '../data';
import type { ThermalStatus } from '../types';
import { Bar, Card, Notice, Seg, useToast } from '../ui';

const MODES = [
  { value: 'quiet', label: 'Quiet' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'performance', label: 'Performance' },
] as const;

type Mode = (typeof MODES)[number]['value'];

const modeCopy: Record<string, { title: string; sub: string }> = {
  quiet: { title: 'Quiet', sub: 'Lower fan speeds, cooler and quieter — less performance headroom.' },
  balanced: { title: 'Balanced', sub: 'The firmware keeps fan noise and performance in the middle.' },
  performance: { title: 'Performance', sub: 'The fan runs earlier and harder so the chip can hold higher clocks.' },
  custom: { title: 'Custom', sub: 'A thermal mode set by Lenovo software.' },
};

function tempTone(c: number): 'good' | 'warn' | 'bad' {
  // Idle/light load on a laptop typically sits between 40 and 75 °C. Show
  // that as neutral green, escalate to amber past 80 °C and red past 90 °C.
  if (c >= 90) return 'bad';
  if (c >= 80) return 'warn';
  return 'good';
}

export function Thermal() {
  const { demo: isDemo } = useData();
  const toast = useToast();
  const [status, setStatus] = useState<ThermalStatus | null>(isDemo ? demo.demoThermal : null);
  const [loading, setLoading] = useState(false);
  const [changing, setChanging] = useState<Mode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    if (isDemo) return;
    try {
      const s = await api.getThermalStatus();
      if (mounted.current) setStatus(s);
      if (mounted.current) setError(null);
    } catch (e) {
      if (mounted.current) setError(String(e));
    }
  }, [isDemo]);

  useEffect(() => {
    mounted.current = true;
    void load();
    const t = window.setInterval(() => void load(), 5000);
    return () => {
      mounted.current = false;
      window.clearInterval(t);
    };
  }, [load]);

  const refresh = async () => {
    setLoading(true);
    await load();
    if (mounted.current) setLoading(false);
  };

  const changeMode = async (mode: Mode) => {
    if (changing) return;
    setChanging(mode);
    setError(null);
    try {
      if (isDemo) {
        await new Promise((r) => setTimeout(r, 500));
        setStatus((prev) => (prev ? { ...prev, fanMode: mode, fanModeRaw: mode === 'quiet' ? 17 : mode === 'balanced' ? 19 : 21 } : prev));
      } else {
        const s = await api.setFanMode(mode);
        setStatus(s);
      }
      toast(`Fan mode set to ${modeCopy[mode].title}`, 'good');
    } catch (e) {
      const msg = String(e);
      setError(msg);
      toast(`Could not change fan mode: ${msg}`, 'bad');
    } finally {
      if (mounted.current) setChanging(null);
    }
  };

  const hottest = status?.hottestCelsius ?? null;
  const mode = status?.fanMode ?? null;
  const zones = status?.zones ?? [];
  const top = zones.slice(0, 12);
  const maxTemp = Math.max(110, ...zones.map((z) => z.celsius), 1);

  return (
    <Card
      title="Thermal sensors & fan mode"
      icon={<Thermometer size={15} />}
      sub="ACPI thermal zones from Windows plus the Lenovo smart-fan mode the firmware exposes"
      action={
        <button className="btn sm" onClick={() => void refresh()} disabled={loading}>
          {loading ? <span className="spin" /> : <RefreshCw size={14} />} Refresh
        </button>
      }
    >
      <div className="grid g2" style={{ gap: 16 }}>
        <div>
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <span className={`chip ${hottest !== null ? tempTone(hottest) : ''}`} style={{ fontSize: 14, padding: '6px 12px' }}>
              <Gauge size={14} /> {hottest !== null ? `${hottest.toFixed(1)} °C hottest` : 'No sensors'}
            </span>
            <div className="muted" style={{ fontSize: 12.5 }}>
              {zones.length} thermal zone{zones.length === 1 ? '' : 's'} reporting
            </div>
          </div>

          {top.length > 0 ? (
            <div className="list" style={{ marginTop: 12 }}>
              {top.map((z) => {
                const pct = Math.max(0, Math.min(100, (z.celsius / maxTemp) * 100));
                return (
                  <div className="list-item" key={z.name} style={{ padding: '5px 0', gap: 10 }}>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="row between" style={{ gap: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {z.name.replace(/^\\_SB\./i, '').replace(/^_SB\./i, '')}
                        </span>
                        <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
                          {z.celsius.toFixed(1)} °C
                        </span>
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <Bar value={pct} tone={tempTone(z.celsius)} />
                      </div>
                    </div>
                  </div>
                );
              })}
              {zones.length > top.length && (
                <div className="faint" style={{ fontSize: 11.5, marginTop: 4 }}>
                  Showing the {top.length} hottest of {zones.length} zones.
                </div>
              )}
            </div>
          ) : (
            <div className="empty" style={{ marginTop: 12 }}>
              Windows is not reporting any thermal zone on this PC.
            </div>
          )}
        </div>

        <div>
          <div className="card-title" style={{ fontSize: 13, marginBottom: 8 }}>
            <Fan size={15} /> Smart fan mode
          </div>
          {status?.fanControlAvailable ? (
            <>
              <Seg
                value={(mode ?? 'balanced') as Mode}
                onChange={(v) => void changeMode(v)}
                options={MODES.map((m) => ({ value: m.value, label: m.label }))}
              />
              <div className="muted" style={{ fontSize: 12.5, marginTop: 10, minHeight: 36 }}>
                {mode && modeCopy[mode] ? modeCopy[mode].sub : modeCopy.custom.sub}
              </div>
              <div className="row" style={{ gap: 6, marginTop: 6 }}>
                <span className={`chip ${mode === 'performance' ? 'accent' : mode === 'quiet' ? 'info' : 'good'}`}>
                  {mode ? modeCopy[mode]?.title ?? mode : 'Unknown'} ok
                </span>
                <span className="chip">raw {status.fanModeRaw ?? '—'}</span>
              </div>
              {changing && (
                <div className="row" style={{ gap: 8, marginTop: 8, fontSize: 12 }}>
                  <span className="spin" /> Applying {changing}…
                </div>
              )}
            </>
          ) : status?.fanAccessDenied ? (
            <div className="muted" style={{ fontSize: 12.5 }}>
              Lenovo fan control is present, but Windows only lets an elevated app read or change it.
            </div>
          ) : (
            <div className="muted" style={{ fontSize: 12.5 }}>
              This firmware does not expose a fan mode to Windows.
            </div>
          )}

          {status?.note && (
            <div style={{ marginTop: 12 }}>
              <Notice tone={!status.fanControlAvailable && !status.fanAccessDenied ? undefined : status.fanAccessDenied || !status.elevated ? 'warn' : undefined}>
                {status.fanAccessDenied || status.fanControlAvailable ? (
                  <ShieldAlert size={14} />
                ) : (
                  <Info size={14} />
                )}{' '}
                {status.note}
              </Notice>
            </div>
          )}

          {error && (
            <div style={{ marginTop: 10 }}>
              <Notice tone="warn">
                <ShieldAlert size={14} /> {error}
              </Notice>
            </div>
          )}

          <div className="muted" style={{ fontSize: 12, marginTop: 12, lineHeight: 1.5 }}>
            Changing the mode talks to the firmware's own thermal controller — the same one Lenovo Vantage uses — so
            it needs administrator rights. It does not write to the BIOS or flash any firmware, and the change is
            safe: the EC still enforces the chip's temperature limits.
          </div>
        </div>
      </div>
    </Card>
  );
}
