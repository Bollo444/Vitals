import React from 'react';
import {
  Info,
  Lock,
  Settings,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Card, Notice, Switch, useToast } from '../ui';

export function Privacy() {
  const { privacy, updatePrivacy, demo } = useData();
  const toast = useToast();

  const toggle = async (id: string, next: boolean) => {
    if (demo) {
      await updatePrivacy(id, next);
      return;
    }
    try {
      await updatePrivacy(id, next);
      toast(next ? 'Privacy protection enabled' : 'Setting restored', 'good');
    } catch (e) {
      toast(String(e), 'bad');
    }
  };

  const items = privacy?.items ?? [];
  const protectedCount = items.filter((i) => i.actionable && i.protected).length;
  const actionableCount = items.filter((i) => i.actionable).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Security</div>
          <h1>Privacy</h1>
          <p>
            See and control what Windows shares about you. Every switch here edits your own user settings and is fully
            reversible. Vantage Free itself sends nothing anywhere.
          </p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => { void api.launchWindowsSettings('privacy').catch(() => toast('Open Windows privacy settings', '')); }}>
            <Settings size={14} /> Open Windows privacy settings
          </button>
        </div>
      </div>

      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--good-soft)', color: 'var(--good)', display: 'grid', placeItems: 'center' }}>
              <ShieldCheck size={18} />
            </span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Protected</div>
              <div style={{ fontSize: 19, fontWeight: 700 }}>{protectedCount} / {actionableCount}</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--info-soft)', color: 'var(--info)', display: 'grid', placeItems: 'center' }}>
              <Lock size={18} />
            </span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Data sent by Vantage Free</div>
              <div style={{ fontSize: 19, fontWeight: 700 }}>None</div>
            </div>
          </div>
        </Card>
        <Card compact>
          <div className="row" style={{ gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
              <ShieldOff size={18} />
            </span>
            <div>
              <div className="faint" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Internet required</div>
              <div style={{ fontSize: 19, fontWeight: 700 }}>No</div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Windows privacy controls" icon={<ShieldCheck size={15} />} sub="Toggle to protect your privacy; toggle back to restore the Windows default">
        <div className="list">
          {items.map((item) => (
            <div className="list-item" key={item.id}>
              <div className={`sicon ${item.protected ? 'good' : ''}`}>
                {item.protected ? <ShieldCheck size={15} /> : <Info size={15} />}
              </div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>{item.detail}</div>
              </div>
              {item.actionable ? (
                <div className="row" style={{ gap: 10 }}>
                  <span className={`chip ${item.protected ? 'good' : ''}`}>{item.protected ? 'Protected' : item.status}</span>
                  <Switch
                    checked={item.protected}
                    onChange={(v) => void toggle(item.id, v)}
                    title={item.protected ? 'Restore default' : 'Protect my privacy'}
                  />
                </div>
              ) : (
                <span className="chip">{item.status}</span>
              )}
            </div>
          ))}
          {items.length === 0 && <div className="empty"><span className="spin" /> Reading privacy settings…</div>}
        </div>
      </Card>

      {privacy?.note && (
        <div style={{ marginTop: 16 }}>
          <Notice>
            <Info size={14} /> {privacy.note}
          </Notice>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Notice tone="warn">
          <Info size={14} /> Some Windows diagnostic settings are managed by your organisation or by Group Policy. If a
          switch does not stick, open the Windows Settings page for the authoritative control.
        </Notice>
      </div>
    </div>
  );
}
