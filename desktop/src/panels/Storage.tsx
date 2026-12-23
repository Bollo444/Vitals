import React from 'react';
import { FolderOpen, HardDrive, Info, ShieldCheck } from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Bar, Card, KV, Notice, fmtBytes, useToast } from '../ui';

export function Storage() {
  const { hardware } = useData();
  const toast = useToast();
  const disks = hardware?.disks ?? [];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Storage</div>
          <h1>Storage</h1>
          <p>Drive capacity and free space, live from Windows. Cleanup suggestions are local and never delete anything automatically.</p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => { void api.launchWindowsSettings('storage').catch(() => toast('Open Settings → System → Storage', '')); }}>
            <FolderOpen size={14} /> Open Storage settings
          </button>
        </div>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        {disks.length === 0 ? (
          <Card>
            <div className="empty">No fixed drives reported.</div>
          </Card>
        ) : (
          disks.map((d) => {
            const used = d.totalBytes - d.freeBytes;
            const pct = d.totalBytes ? (used / d.totalBytes) * 100 : 0;
            const tone = pct > 90 ? 'bad' : pct > 75 ? 'warn' : 'good';
            return (
              <Card key={d.mount} title={`${d.name}`} icon={<HardDrive size={15} />} sub={`${d.fileSystem} · ${d.mount}`}>
                <div className="row" style={{ gap: 16 }}>
                  <div className="grow">
                    <div className="big">
                      {fmtBytes(d.freeBytes)}
                      <small>free</small>
                    </div>
                    <div className="muted" style={{ fontSize: 12.5 }}>{fmtBytes(d.totalBytes)} total</div>
                  </div>
                  <span className={`chip ${tone}`}>{pct.toFixed(0)}% used</span>
                </div>
                <div style={{ marginTop: 14 }}>
                  <Bar value={pct} tone={tone} />
                </div>
                <div className="kv" style={{ marginTop: 14 }}>
                  <KV k="Used" v={fmtBytes(used)} />
                  <KV k="Free" v={fmtBytes(d.freeBytes)} />
                  <KV k="File system" v={d.fileSystem} />
                </div>
              </Card>
            );
          })
        )}
      </div>

      <div className="grid g2">
        <Card title="Cleanup guide" icon={<Info size={15} />} sub="Free up space safely">
          <div className="list">
            <CleanupRow title="Storage Sense" desc="Let Windows automatically clear temporary files and the recycle bin." action="Open Storage Sense" onClick={() => { void api.launchWindowsSettings('storage').catch(() => toast('Open Settings → System → Storage', '')); }} />
            <CleanupRow title="Disk Cleanup" desc="Run Windows Disk Cleanup to remove old system files, downloads caches and more." action="Open suggested app" onClick={() => toast('Search for “Disk Cleanup” in Start', '')} />
            <CleanupRow title="Downloads folder" desc="Large old installers are the most common space hogs. Review them yourself." action="Tip" onClick={() => toast('Check C:\\Users\\<you>\\Downloads', '')} />
            <CleanupRow title="Recycle Bin" desc="Empty it after confirming nothing you need is inside." action="Tip" onClick={() => toast('Right-click Recycle Bin → Empty Recycle Bin', '')} />
          </div>
          <Notice>
            <ShieldCheck size={14} /> Vantage Free will never delete files or run cleanup commands for you. These are
            hand-offs to the official Windows tools.
          </Notice>
        </Card>

        <Card title="At a glance" icon={<HardDrive size={15} />}>
          <div className="kv">
            <KV k="Drives" v={String(disks.length)} />
            <KV k="Total capacity" v={fmtBytes(disks.reduce((a, b) => a + b.totalBytes, 0))} />
            <KV k="Total free" v={fmtBytes(disks.reduce((a, b) => a + b.freeBytes, 0))} />
            <KV k="Lowest free" v={disks.length ? `${Math.min(...disks.map((d) => (d.totalBytes ? (d.freeBytes / d.totalBytes) * 100 : 0))).toFixed(0)}%` : '—'} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function CleanupRow({ title, desc, action, onClick }: { title: string; desc: string; action: string; onClick: () => void }) {
  return (
    <div className="list-item">
      <div className="sicon"><FolderOpen size={15} /></div>
      <div className="grow">
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div className="muted" style={{ fontSize: 12 }}>{desc}</div>
      </div>
      <button className="btn ghost sm" onClick={onClick}>{action}</button>
    </div>
  );
}
