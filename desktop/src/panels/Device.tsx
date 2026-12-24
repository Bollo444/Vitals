import React from 'react';
import {
  Cpu,
  HardDrive,
  Info,
  Laptop,
  Monitor,
  PencilRuler,
  SquarePen,
  Wrench,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import { Card, KV, LaptopArt, Notice, fmtBytes, fmtClock, useToast } from '../ui';

export function Device() {
  const { device, hardware, settings, applySetting } = useData();
  const toast = useToast();

  if (!device || !hardware) {
    return (
      <div className="page">
        <div className="empty"><span className="spin" /> Loading device details…</div>
      </div>
    );
  }

  const copyAll = async () => {
    const text = [
      `Device: ${device.family} (${device.model})`,
      `Manufacturer: ${device.manufacturer}`,
      `Serial number: ${device.serial}`,
      `Product number: ${device.machineTypeModel}`,
      `BIOS version: ${device.biosVersion}`,
      `BIOS date: ${device.biosDate}`,
      `Processor: ${device.processor}`,
      `Memory: ${fmtBytes(device.totalMemoryBytes)}`,
      `Logical processors: ${device.logicalProcessors}`,
      `Operating system: ${device.osName} ${device.osVersion} (${device.osBuild})`,
      `Device ID: ${device.deviceId}`,
      `Secure Boot: ${device.secureBoot === null ? 'unknown' : device.secureBoot ? 'On' : 'Off'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('Device details copied', 'good');
    } catch {
      toast('Clipboard is not available', 'bad');
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">My device</div>
          <h1>Device details</h1>
          <p>Identity and hardware inventory read straight from Windows. Copy any field or share the full summary.</p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={copyAll}>
            <SquarePen size={14} /> Copy all details
          </button>
        </div>
      </div>

      <div className="grid g-hero" style={{ marginBottom: 16 }}>
        <Card>
          <div className="device-hero">
            <LaptopArt className="device-art" />
            <div className="grow">
              <div className="row between">
                <div>
                  <h2>{device.family}</h2>
                  <div className="sub">{device.manufacturer} · {device.model}</div>
                </div>
                <span className="chip accent">Read-only inventory</span>
              </div>
              <div className="kv">
                <KV k="Serial number" v={settings.showSerial ? device.serial || '-' : 'Hidden'} copy={device.serial} />
                <KV k="Product number" v={device.machineTypeModel || '-'} copy={device.machineTypeModel} />
                <KV k="BIOS version" v={device.biosVersion || '-'} copy={device.biosVersion} />
                <KV k="BIOS date" v={device.biosDate || '-'} />
                <KV k="Device ID" v={device.deviceId || '-'} copy={device.deviceId} />
                <KV k="Machine type model" v={device.machineTypeModel || '-'} />
              </div>
            </div>
          </div>
        </Card>

        <Card title="Warranty" icon={<Info size={15} />}>
          {device.warranty.available ? (
            <div className="muted">{device.warranty.note}</div>
          ) : (
            <div className="stack sm">
              <div className="muted" style={{ fontSize: 13 }}>
                {device.warranty.note}
              </div>
              <div className="row wrap" style={{ gap: 6 }}>
                <span className="chip good">No login needed</span>
                <span className="chip">Works offline</span>
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                Tip: search your serial number on Lenovo's support site to see your exact coverage dates.
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <Card title="Processor" icon={<Cpu size={15} />}>
          <div className="kv">
            <KV k="Name" v={device.processor} />
            <KV k="Logical processors" v={String(device.logicalProcessors)} />
            <KV k="Clock speed" v={fmtClock(hardware.cpuClockMhz)} />
            <KV k="Architecture" v={device.isArm ? 'ARM64' : (device.processor.includes('Intel') ? 'x64 (Intel)' : 'x64')} />
          </div>
        </Card>

        <Card title="Memory" icon={<PencilRuler size={15} />}>
          <div className="kv">
            <KV k="Total" v={fmtBytes(device.totalMemoryBytes)} />
            <KV k="Available" v={fmtBytes(hardware.memoryAvailableBytes)} />
            <KV k="In use" v={fmtBytes(device.totalMemoryBytes - hardware.memoryAvailableBytes)} />
            <KV k="Type" v={device.isArm ? 'LPDDR5 / LPDDR5X (soldered)' : 'System RAM'} />
          </div>
        </Card>

        <Card title="Storage" icon={<HardDrive size={15} />}>
          <div className="kv">
            <KV k="Drive" v={hardware.disks[0]?.name ?? '-'} />
            <KV k="Mount" v={hardware.disks[0]?.mount ?? '-'} />
            <KV k="File system" v={hardware.disks[0]?.fileSystem || '-'} />
            <KV k="Capacity" v={fmtBytes(hardware.disks[0]?.totalBytes ?? 0)} />
            <KV k="Free" v={fmtBytes(hardware.disks[0]?.freeBytes ?? 0)} />
          </div>
        </Card>

        <Card title="Graphics" icon={<Monitor size={15} />}>
          {hardware.gpu.length === 0 ? (
            <div className="empty">No active display adapter reported.</div>
          ) : (
            <div className="kv">
              {hardware.gpu.map((g) => (
                <React.Fragment key={g.name}>
                  <KV k="Adapter" v={g.name} />
                  <KV k="Driver" v={g.driverVersion || '-'} />
                  <KV k="Vendor" v={g.vendor || g.name.split(' ')[0]} />
                </React.Fragment>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <Card title="System" icon={<Laptop size={15} />}>
          <div className="kv">
            <KV k="Operating system" v={`${device.osName} ${device.osVersion}`} />
            <KV k="Build" v={device.osBuild} />
            <KV k="Secure Boot" v={device.secureBoot === null ? 'Unknown' : device.secureBoot ? 'Enabled' : 'Disabled'} />
            <KV k="Form factor" v={device.enclosureType} />
          </div>
        </Card>

        <Card title="Device settings" icon={<Wrench size={15} />}>
          <div className="stack sm">
            <div className="row between">
              <div>
                <div style={{ fontWeight: 600 }}>Show serial number on cards</div>
                <div className="muted" style={{ fontSize: 12 }}>Hide sensitive identifiers when sharing your screen.</div>
              </div>
              <button
                className={`switch ${settings.showSerial ? 'on' : ''}`}
                onClick={() => {
                  void applySetting('showSerial', !settings.showSerial).catch(() => {});
                }}
              />
            </div>
            <Notice>
              <Wrench size={14} /> Need to rename this PC or change workgroup settings? Open Windows Settings → System →
              About.
            </Notice>
            <div className="btn-row">
              <button className="btn sm" onClick={() => { void api.launchWindowsSettings('about').catch(() => toast('Open Windows Settings → System → About', '')); }}>
                Open Windows About
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
