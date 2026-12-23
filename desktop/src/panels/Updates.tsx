import React from 'react';
import {
  ArrowUpCircle,
  Download,
  History,
  Info,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Card, KV, Notice, useToast } from '../ui';

export function Updates() {
  const { updates, refreshAll, demo } = useData();
  const toast = useToast();

  const check = async () => {
    if (!demo) {
      try {
        await api.checkUpdateStatus();
      } catch {
        /* ignore */
      }
    }
    await refreshAll();
    toast('Update status refreshed', 'good');
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">System</div>
          <h1>Windows Update</h1>
          <p>
            Your Windows version, build, recent hotfixes and whether a restart is pending. Read-only: Vantage Free never
            installs or removes updates on its own.
          </p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={check}>
            <RefreshCw size={14} /> Refresh status
          </button>
          <button className="btn primary" onClick={() => { void api.launchWindowsSettings('update').catch(() => toast('Open Settings → Windows Update', '')); }}>
            <ArrowUpCircle size={14} /> Open Windows Update
          </button>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card title="Current build" icon={<Download size={15} />}>
          {updates ? (
            <>
              <div className="row between">
                <div>
                  <div className="big">{updates.osName} {updates.currentVersion}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>Build {updates.build}</div>
                </div>
                <span className={`chip ${updates.pendingReboot ? 'warn' : 'good'}`}>
                  {updates.pendingReboot ? 'Restart pending' : 'Up to date'}
                </span>
              </div>
              <div className="kv" style={{ marginTop: 14 }}>
                <KV k="Version" v={updates.currentVersion || '—'} />
                <KV k="Build" v={updates.build || '—'} />
                <KV k="Restart pending" v={updates.pendingReboot ? 'Yes' : 'No'} />
                <KV k="Recent hotfixes" v={String(updates.recent.length)} />
              </div>
              {updates.pendingReboot && (
                <div style={{ marginTop: 12 }}>
                  <Notice tone="warn">
                    Windows has updates waiting for a restart. Save your work and restart when convenient, or open
                    Windows Update to schedule it.
                  </Notice>
                </div>
              )}
            </>
          ) : (
            <div className="empty"><span className="spin" /> Reading update status…</div>
          )}
        </Card>

        <Card title="Last installed" icon={<ShieldCheck size={15} />}>
          {updates?.lastInstalled ? (
            <div className="kv">
              <KV k="Hotfix" v={updates.lastInstalled.hotfixId} />
              <KV k="Type" v={updates.lastInstalled.description || '—'} />
              <KV k="Installed on" v={updates.lastInstalled.installedOn || '—'} />
              <KV k="Installed by" v={updates.lastInstalled.installedBy || '—'} />
            </div>
          ) : (
            <div className="empty">No recent hotfixes reported.</div>
          )}
          <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            This list comes from Windows' Quick Fix Engineering inventory.
          </div>
        </Card>
      </div>

      <Card title="Recent hotfixes" icon={<History size={15} />} sub="The latest updates installed on this PC">
        <div className="list">
          {(updates?.recent ?? []).map((u) => (
            <div className="list-item" key={u.hotfixId}>
              <div className="sicon good"><Download size={15} /></div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>{u.hotfixId}</div>
                <div className="muted" style={{ fontSize: 12 }}>{u.description || 'Update'}</div>
              </div>
              <span className="chip">{u.installedOn || '—'}</span>
            </div>
          ))}
          {(!updates?.recent || updates.recent.length === 0) && (
            <div className="empty">No hotfix history available.</div>
          )}
        </div>
      </Card>

      <div style={{ marginTop: 16 }}>
        <Notice>
          <Info size={14} /> Driver updates are delivered by Windows Update and your OEM's official support site.
          Vantage Free lists what is installed but does not push firmware or driver installs.
        </Notice>
      </div>
    </div>
  );
}
