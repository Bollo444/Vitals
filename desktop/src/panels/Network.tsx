import React from 'react';
import { Cable, Globe, Lock, Network as NetIcon, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Card, KV, Notice, Ring, useToast } from '../ui';

export function Network() {
  const { network, refreshAll } = useData();
  const toast = useToast();
  const active = network?.adapters.find((a) => a.connected);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Connectivity</div>
          <h1>Network</h1>
          <p>Active connection, link speed and every network adapter on this PC. Diagnostics are read-only.</p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => void refreshAll()}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn" onClick={() => { void api.launchWindowsSettings('network').catch(() => toast('Open Windows network settings', '')); }}>
            <Globe size={14} /> Windows network settings
          </button>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card>
          <div className="row" style={{ gap: 16 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: network?.connected ? 'var(--good-soft)' : 'var(--bg-soft)',
                color: network?.connected ? 'var(--good)' : 'var(--text-3)',
                display: 'grid',
                placeItems: 'center',
                flex: 'none',
              }}
            >
              {network?.connected ? <Wifi size={30} /> : <WifiOff size={30} />}
            </div>
            <div className="grow">
              <div className="row between">
                <div>
                  <div className="big" style={{ fontSize: 22 }}>
                    {network?.connected ? network.ssid || 'Connected' : 'Not connected'}
                  </div>
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    {network?.interface || 'No active adapter'}
                  </div>
                </div>
                <span className={`chip ${network?.connected ? 'good' : 'bad'}`}>
                  {network?.connected ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="kv" style={{ marginTop: 14 }}>
                <KV k="IPv4 address" v={network?.profile || '—'} />
                <KV k="Adapter" v={network?.interface || '—'} />
                <KV k="Link speed" v={active?.linkSpeedMbps ? `${active.linkSpeedMbps} Mbps` : '—'} />
                <KV k="Security" v={network?.security || '—'} />
                <KV k="MAC address" v={active?.mac || '—'} copy={active?.mac || ''} />
              </div>
            </div>
            {network?.connected && network.signalPercent !== null && network.signalPercent !== undefined && (
              <div style={{ flex: 'none' }}>
                <Ring value={network.signalPercent} size={92} stroke={8} color="var(--good)" label="Signal" />
              </div>
            )}
          </div>
          {network?.note && (
            <div style={{ marginTop: 12 }}>
              <Notice>{network.note}</Notice>
            </div>
          )}
        </Card>

        <Card title="Connection health" icon={<NetIcon size={15} />}>
          <div className="list">
            <div className="list-item">
              <div className={`sicon ${network?.connected ? 'good' : 'bad'}`}>{network?.connected ? <Wifi size={15} /> : <WifiOff size={15} />}</div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>Internet connectivity</div>
                <div className="muted" style={{ fontSize: 12 }}>{network?.connected ? 'Adapter is up with a link' : 'No active link'}</div>
              </div>
            </div>
            <div className="list-item">
              <div className="sicon"><Lock size={15} /></div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>Link security</div>
                <div className="muted" style={{ fontSize: 12 }}>{network?.security || 'Unknown'}</div>
              </div>
            </div>
            <div className="list-item">
              <div className="sicon"><Cable size={15} /></div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>Adapters found</div>
                <div className="muted" style={{ fontSize: 12 }}>{network?.adapters.length ?? 0} network adapter(s)</div>
              </div>
            </div>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            Vantage Free does not scan Wi-Fi networks or reset adapters automatically — that is a job for Windows
            Settings, which you can open any time.
          </div>
        </Card>
      </div>

      <Card title="All adapters" icon={<Cable size={15} />} sub="Every adapter Windows reports, with its link state">
        <div className="list">
          {(network?.adapters ?? []).map((a, i) => (
            <div className="list-item" key={`${a.name}-${i}`}>
              <div className={`sicon ${a.connected ? 'good' : ''}`}>
                {a.description === 'Wi-Fi' ? <Wifi size={15} /> : <Cable size={15} />}
              </div>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>{a.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {a.description} · {a.mac || 'no MAC'} {a.linkSpeedMbps ? `· ${a.linkSpeedMbps} Mbps` : ''}
                </div>
              </div>
              <span className={`chip ${a.connected ? 'good' : ''}`}>{a.status}</span>
            </div>
          ))}
          {(!network?.adapters || network.adapters.length === 0) && (
            <div className="empty">No adapters reported.</div>
          )}
        </div>
      </Card>
    </div>
  );
}
