import React from 'react';
import {
  BatteryCharging,
  BatteryFull,
  BatteryLow,
  Gauge,
  Plug,
  Shield,
  Timer,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Bar, BatteryGlyph, Card, KV, Notice, Ring, fmtBytes, fmtMins, useToast } from '../ui';

// A practical, free take on charge thresholds: guidance + one-click link
// to the Windows battery settings (no Lenovo add-in required).
const CONSERVATION_TIP =
  'Charging to 80% and avoiding long stretches at 100% slows lithium-ion wear. Vantage Free reminds you instead of locking the charge level.';

export function Battery() {
  const { battery, device } = useData();
  const toast = useToast();

  if (!battery || !battery.present) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <div className="crumb">Power</div>
            <h1>Battery</h1>
            <p>Battery health, charge state and charging guidance.</p>
          </div>
        </div>
        <Card>
          <div className="empty">{battery?.note || 'No battery detected on this device.'}</div>
        </Card>
      </div>
    );
  }

  const pct = battery.percent ?? 0;
  const health = battery.healthPercent;
  const healthTone = health === null ? '' : health >= 85 ? 'good' : health >= 70 ? 'warn' : 'bad';
  const full = battery.fullChargeCapacityMwh ? battery.fullChargeCapacityMwh * 3600 : 0;
  const design = battery.designCapacityMwh ? battery.designCapacityMwh * 3600 : 0;
  const worn = battery.designCapacityMwh && battery.fullChargeCapacityMwh
    ? Math.max(0, design - full)
    : 0;
  const wearPct = design ? (worn / design) * 100 : 0;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Power</div>
          <h1>Battery</h1>
          <p>Live charge state, capacity and health read from Windows. All battery features are free and always will be.</p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => { void api.launchWindowsSettings('battery').catch(() => toast('Open Settings → System → Power & battery', '')); }}>
            <Plug size={14} /> Windows power settings
          </button>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card>
          <div className="battery-face">
            <BatteryGlyph percent={pct} charging={!!battery.charging} />
            <div>
              <div className="big" style={{ fontSize: 44 }}>
                {pct}
                <small style={{ fontSize: 18 }}>%</small>
              </div>
              <div className="muted" style={{ textTransform: 'capitalize', fontSize: 13 }}>
                {battery.status}
                {battery.acOnline ? ' · AC adapter connected' : ' · running on battery'}
              </div>
            </div>
            <div className="grow" style={{ textAlign: 'right' }}>
              <span className={`chip ${healthTone || ''}`}>
                {health === null ? 'Health unknown' : `Health ${health.toFixed(1)}%`}
              </span>
              <div className="faint" style={{ fontSize: 12, marginTop: 6 }}>
                {battery.charging || battery.acOnline ? <Plug size={12} /> : <Timer size={12} />}{' '}
                {battery.charging ? 'Charging' : battery.acOnline ? 'Plugged in' : 'Discharging'}
              </div>
            </div>
          </div>

          <div className="kv" style={{ marginTop: 16 }}>
            <KV k="Remaining" v={fmtMins(battery.estimatedRemainingMinutes)} />
            <KV k="Charge limit" v={battery.chargeLimit ? `${battery.chargeLimit}%` : 'Firmware controlled'} />
            <KV k="Cycle count" v={battery.cycleCount !== null ? String(battery.cycleCount) : '—'} />
            <KV k="Design capacity" v={battery.designCapacityMwh ? fmtBytes(design) : '—'} />
            <KV k="Full charge capacity" v={battery.fullChargeCapacityMwh ? fmtBytes(full) : '—'} />
            <KV k="Worn capacity" v={battery.designCapacityMwh ? `${fmtBytes(worn)} (${wearPct.toFixed(1)}%)` : '—'} />
          </div>
        </Card>

        <div className="stack">
          <Card title="Battery health" icon={<Gauge size={15} />}>
            <div className="row" style={{ gap: 18 }}>
              <Ring
                value={health ?? 0}
                size={110}
                stroke={10}
                color={health === null ? 'var(--text-3)' : health >= 85 ? 'var(--good)' : health >= 70 ? 'var(--warn)' : 'var(--bad)'}
                label="Health"
                text={health === null ? 'N/A' : `${health.toFixed(0)}%`}
              />
              <div className="grow">
                <div className="muted" style={{ fontSize: 13 }}>
                  {health === null
                    ? 'Battery capacity details are not available right now — Windows sometimes needs a refresh or the battery report is unavailable.'
                    : health >= 85
                      ? 'Your battery is in good condition.'
                      : health >= 70
                        ? 'Some wear is visible. Mild conservation habits will help.'
                        : 'Significant wear. Consider a battery replacement.'}
                </div>
                <div className="stack sm" style={{ marginTop: 10 }}>
                  <div className="row between">
                    <span className="muted" style={{ fontSize: 12 }}>Cycles</span>
                    <strong>{battery.cycleCount ?? '—'}</strong>
                  </div>
                  <Bar value={health ?? 0} tone={health === null ? '' : health >= 85 ? 'good' : health >= 70 ? 'warn' : 'bad'} />
                </div>
              </div>
            </div>
          </Card>

          <Card title="Charging tips" icon={<Shield size={15} />}>
            <div className="muted" style={{ fontSize: 12.5 }}>{CONSERVATION_TIP}</div>
            <div className="list" style={{ marginTop: 8 }}>
              <div className="list-item">
                <div className="sicon good"><BatteryFull size={15} /></div>
                <div className="grow"><div style={{ fontWeight: 600 }}>20–80% is the sweet spot</div><div className="muted" style={{ fontSize: 12 }}>Keep it there when you can; full charges are fine before travel.</div></div>
              </div>
              <div className="list-item">
                <div className="sicon warn"><BatteryLow size={15} /></div>
                <div className="grow"><div style={{ fontWeight: 600 }}>Avoid deep discharges</div><div className="muted" style={{ fontSize: 12 }}>Plug in before you drop below 15–20%.</div></div>
              </div>
              <div className="list-item">
                <div className="sicon"><BatteryCharging size={15} /></div>
                <div className="grow"><div style={{ fontWeight: 600 }}>Heat is the enemy</div><div className="muted" style={{ fontSize: 12 }}>Charge in a cool, ventilated spot instead of on a blanket.</div></div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid g2">
        <Card title="Power adapter" icon={<Plug size={15} />}>
          <div className="kv">
            <KV k="AC status" v={battery.acOnline ? 'Connected' : 'Not connected'} />
            <KV k="Power state" v={battery.charging ? 'Charging' : battery.fullCharged ? 'Fully charged' : 'On battery'} />
            <KV k="Device" v={device?.family || '—'} />
          </div>
        </Card>

        <Card title="Why no charge limit switch?" icon={<Shield size={15} />}>
          <Notice>
            Charge thresholds are controlled by OEM firmware/EC code, which is not exposed through a standard Windows
            API. Vantage Free does not fake it — it shows what Windows actually reports and links you to the official
            Windows power settings instead.
          </Notice>
        </Card>
      </div>
    </div>
  );
}
