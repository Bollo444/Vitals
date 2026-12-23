import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  PlugZap,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  TriangleAlert,
  User,
} from 'lucide-react';
import { api } from '../api';
import { useData } from '../data';
import type { AiConfig, AiMessage, ThermalStatus } from '../types';
import { Card, Notice, useToast } from '../ui';

const PRESETS: { label: string; baseUrl: string; model: string }[] = [
  { label: 'Local gateway (this PC)', baseUrl: 'http://127.0.0.1:8787', model: 'claude-sonnet-5' },
  { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { label: 'Anthropic', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-5' },
  { label: 'Ollama (local)', baseUrl: 'http://localhost:11434/v1', model: 'llama3.2' },
  { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
];

const SUGGESTIONS = [
  'Why is my battery health dropping?',
  'Is my disk running low on space?',
  'What should I do about high memory use?',
  'Summarise this PC for a support ticket.',
  'How can I keep my battery healthy?',
];

function buildContext(d: {
  device: ReturnType<typeof useData>['device'];
  hardware: ReturnType<typeof useData>['hardware'];
  battery: ReturnType<typeof useData>['battery'];
  network: ReturnType<typeof useData>['network'];
  updates: ReturnType<typeof useData>['updates'];
  thermal: ThermalStatus | null;
}): string {
  const { device, hardware, battery, network, updates, thermal } = d;
  const lines: string[] = [];
  if (device) {
    lines.push(`Device: ${device.family} (${device.model}), manufacturer ${device.manufacturer}, form factor ${device.enclosureType}`);
    lines.push(`Processor: ${device.processor}; ${device.logicalProcessors} logical cores; OS ${device.osName} ${device.osVersion} build ${device.osBuild}`);
    lines.push(`Memory: ${(device.totalMemoryBytes / 1024 ** 3).toFixed(1)} GB; Secure Boot: ${device.secureBoot === null ? 'unknown' : device.secureBoot ? 'on' : 'off'}`);
    lines.push(`BIOS: ${device.biosVersion || 'unknown'}`);
  }
  if (hardware) {
    const memUsed = hardware.memoryTotalBytes - hardware.memoryAvailableBytes;
    lines.push(`Live CPU: ${(hardware.cpuPercent ?? 0).toFixed(0)}%`);
    lines.push(`Live memory: ${(memUsed / 1024 ** 3).toFixed(1)} GB used of ${(hardware.memoryTotalBytes / 1024 ** 3).toFixed(1)} GB`);
    // Skip cloud/virtual drives (e.g. Google Drive letters) and names that
    // contain an email address — only physical fixed disks belong in the
    // context sent to the AI endpoint.
    const physical = hardware.disks.filter(
      (d) => !d.name.includes('@') && !d.name.toLowerCase().includes('google') && d.mount.toLowerCase().startsWith('c:'),
    );
    for (const disk of physical) {
      const free = disk.totalBytes ? ((disk.freeBytes / disk.totalBytes) * 100).toFixed(0) : '0';
      lines.push(`Disk ${disk.mount} (${disk.name}): ${(disk.freeBytes / 1024 ** 3).toFixed(0)} GB free of ${(disk.totalBytes / 1024 ** 3).toFixed(0)} GB (${free}% free), ${disk.fileSystem}`);
    }
    if (hardware.gpu.length) lines.push(`Graphics: ${hardware.gpu.map((g) => g.name).join(', ')}`);
  }
  if (battery?.present) {
    lines.push(`Battery: ${battery.percent ?? '?'}% (${battery.status}), health ${battery.healthPercent?.toFixed(1) ?? 'unknown'}%, cycles ${battery.cycleCount ?? 'unknown'}, design ${((battery.designCapacityMwh ?? 0) / 1000).toFixed(1)} Wh, full charge ${((battery.fullChargeCapacityMwh ?? 0) / 1000).toFixed(1)} Wh`);
  }
  if (network) {
    lines.push(`Network: ${network.connected ? `connected via ${network.interface ?? 'adapter'}${network.ssid ? ` to ${network.ssid}` : ''}` : 'not connected'}`);
  }
  if (updates) {
    lines.push(`Windows: ${updates.osName} ${updates.currentVersion} build ${updates.build}; restart pending: ${updates.pendingReboot ? 'yes' : 'no'}`);
  }
  if (thermal) {
    const hottest = thermal.hottestCelsius !== null ? `${thermal.hottestCelsius.toFixed(1)} °C` : 'unknown';
    const mode = thermal.fanMode ?? (thermal.fanAccessDenied ? 'unavailable (needs admin)' : 'unknown');
    lines.push(`Thermal: hottest sensor ${hottest}; fan mode ${mode}`);
  }
  return lines.join('\n');
}

export function Ai() {
  const { device, hardware, battery, network, updates, demo } = useData();
  const toast = useToast();

  const [config, setConfig] = useState<AiConfig>({
    baseUrl: 'http://127.0.0.1:8787',
    model: 'claude-sonnet-5',
    apiKey: '',
    enabled: false,
  });
  const [configLoaded, setConfigLoaded] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thermal, setThermal] = useState<ThermalStatus | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Live thermal info for the hardware context (best-effort; never blocks chat).
  useEffect(() => {
    if (demo) return;
    let cancelled = false;
    const load = async () => {
      try {
        const s = await api.getThermalStatus();
        if (!cancelled) setThermal(s);
      } catch {
        /* ignore — context just omits the thermal line */
      }
    };
    void load();
    const t = window.setInterval(() => void load(), 30000);
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, [demo]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const c = await api.getAiConfig();
        if (!cancelled) {
          setConfig(c);
          setConfigLoaded(true);
          if (!c.enabled) setShowSettings(true);
        }
      } catch {
        if (!cancelled) setConfigLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const context = useMemo(
    () => buildContext({ device, hardware, battery, network, updates, thermal }),
    [device, hardware, battery, network, updates, thermal],
  );

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, []);

  const saveConfig = async (next: AiConfig) => {
    setSaving(true);
    setError(null);
    try {
      const saved = await api.saveAiConfig(next);
      setConfig(saved);
      setShowSettings(false);
      toast('AI settings saved', 'good');
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  };

  const send = async (text?: string) => {
    const question = (text ?? input).trim();
    if (!question || sending) return;
    setError(null);
    setInput('');
    const history = messages.slice(-12);
    setMessages((m) => [...m, { role: 'user', content: question }]);
    setSending(true);
    scrollToEnd();
    try {
      const res = await api.aiChat(question, context, history);
      setMessages((m) => [...m, { role: 'assistant', content: res.reply }]);
    } catch (e) {
      const msg = String(e).replace(/^Error:\s*/i, '');
      setError(msg);
    } finally {
      setSending(false);
      scrollToEnd();
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setError(null);
    try {
      // Persist first so the backend tests exactly what is on screen.
      await api.saveAiConfig(config);
      const msg = await api.aiTestConnection();
      setTestResult(msg);
      toast(msg, 'good');
    } catch (e) {
      const msg = String(e).replace(/^Error:\s*/i, '');
      setTestResult(msg);
      setError(msg);
    } finally {
      setTesting(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    setTestResult(null);
  };

  const ready = config.enabled;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">AI</div>
          <h1>AI Assistant</h1>
          <p>
            Ask questions about this PC. Your question and a short hardware summary are sent only to the endpoint you
            configure, only when you press Send — nothing else leaves your machine.
          </p>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => setShowSettings((s) => !s)}>
            <Settings2 size={14} /> {showSettings ? 'Hide setup' : 'AI settings'}
          </button>
          {messages.length > 0 && (
            <button className="btn ghost" onClick={clearChat}>
              <Trash2 size={14} /> Clear chat
            </button>
          )}
        </div>
      </div>

      {showSettings && (
        <Card title="AI endpoint" icon={<PlugZap size={15} />} sub="OpenAI-compatible or Anthropic-compatible (e.g. a local gateway)" style={{ marginBottom: 16 }}>
          <div className="grid g2">
            <div className="stack sm">
              <label className="t" style={{ fontWeight: 600 }}>Base URL</label>
              <input
                className="text-input"
                value={config.baseUrl}
                placeholder="http://127.0.0.1:8787"
                onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                spellCheck={false}
              />
              <div className="row wrap" style={{ gap: 6 }}>
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="chip"
                    style={{ cursor: 'pointer', border: 0 }}
                    onClick={() => setConfig({ ...config, baseUrl: p.baseUrl, model: p.model })}
                    title={`${p.baseUrl} · ${p.model}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="faint" style={{ fontSize: 12 }}>
                Bare host (http://127.0.0.1:8787) or an API root ending in /v1 both work.
              </div>
            </div>

            <div className="stack sm">
              <label className="t" style={{ fontWeight: 600 }}>Model</label>
              <input
                className="text-input"
                value={config.model}
                placeholder="claude-sonnet-5"
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                spellCheck={false}
              />
              <label className="t" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <KeyRound size={13} /> API key <span className="faint" style={{ fontWeight: 400 }}>(optional for local gateways)</span>
              </label>
              <div className="row" style={{ gap: 6 }}>
                <input
                  className="text-input grow"
                  type={showKey ? 'text' : 'password'}
                  value={config.apiKey}
                  placeholder="sk-… / fai_…"
                  onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  spellCheck={false}
                  autoComplete="off"
                />
                <button type="button" className="btn sm" onClick={() => setShowKey((v) => !v)} title={showKey ? 'Hide key' : 'Show key'}>
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <div className="faint" style={{ fontSize: 12 }}>
                Stored only in %APPDATA%\VantageFree\ai.json on this PC and sent only to the endpoint above.
              </div>
            </div>
          </div>

          <div className="row between" style={{ marginTop: 16, gap: 12, flexWrap: 'wrap' }}>
            <div className="row" style={{ gap: 8 }}>
              <button
                type="button"
                className={`switch ${config.enabled ? 'on' : ''}`}
                onClick={() => setConfig({ ...config, enabled: !config.enabled })}
                title="Enable the AI assistant"
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Enable AI assistant</div>
                <div className="muted" style={{ fontSize: 12 }}>Off by default — nothing is sent until you turn this on and press Send.</div>
              </div>
            </div>
            <div className="btn-row">
              <button className="btn" disabled={testing} onClick={() => void testConnection()}>
                {testing ? <span className="spin" /> : <PlugZap size={15} />} Test connection
              </button>
              <button className="btn primary" disabled={saving} onClick={() => void saveConfig(config)}>
                {saving ? <span className="spin" /> : <CheckCircle2 size={15} />} Save settings
              </button>
            </div>
          </div>
          {testResult && (
            <div style={{ marginTop: 12 }}>
              <Notice tone={error ? 'warn' : undefined}>
                {error ? <TriangleAlert size={14} /> : <CheckCircle2 size={14} />} {testResult}
              </Notice>
            </div>
          )}
        </Card>
      )}

      {!ready && !showSettings && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">
            <TriangleAlert size={14} /> AI assistant is off. Open <strong>AI settings</strong> to enable it and add your
            endpoint (a local gateway such as <code className="code">http://127.0.0.1:8787</code> works out of the box).
          </Notice>
        </div>
      )}

      <div className="grid g-hero" style={{ alignItems: 'start' }}>
        <Card className="chat-card" style={{ display: 'flex', flexDirection: 'column', minHeight: 520 }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <div className="row" style={{ gap: 8 }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                <Bot size={16} />
              </span>
              <div>
                <div style={{ fontWeight: 700 }}>Ask about this PC</div>
                <div className="faint" style={{ fontSize: 11.5 }}>
                  {config.model} · {config.enabled ? 'enabled' : 'disabled'}
                </div>
              </div>
            </div>
            <span className={`chip ${config.enabled ? 'good' : ''}`}>{config.enabled ? 'Ready' : 'Off'}</span>
          </div>

          <div className="chat-scroll grow" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="chat-empty">
                <Sparkles size={26} />
                <div style={{ fontWeight: 700, fontSize: 15 }}>What would you like to know?</div>
                <div className="muted" style={{ fontSize: 12.5, maxWidth: 380 }}>
                  I can see your device model, live CPU/memory, disk space, battery health and Windows update state.
                </div>
                <div className="row wrap" style={{ gap: 8, justifyContent: 'center', marginTop: 8 }}>
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" className="chip" style={{ cursor: 'pointer', border: 0, padding: '6px 11px' }} onClick={() => void send(s)} disabled={!ready || sending}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="stack sm">
                {messages.map((m, i) => (
                  <div key={i} className={`msg ${m.role === 'user' ? 'user' : 'assistant'}`}>
                    <div className="msg-avatar">{m.role === 'user' ? <User size={14} /> : <Bot size={14} />}</div>
                    <div className="msg-body">{m.content}</div>
                  </div>
                ))}
                {sending && (
                  <div className="msg assistant">
                    <div className="msg-avatar"><Bot size={14} /></div>
                    <div className="msg-body muted"><span className="spin" /> Thinking…</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <div style={{ marginTop: 10 }}>
              <Notice tone="warn">
                <TriangleAlert size={14} /> {error}
              </Notice>
            </div>
          )}

          <div className="chat-input-row">
            <textarea
              className="chat-input"
              placeholder={ready ? 'Ask anything about this PC…' : 'Enable AI assistant in AI settings first…'}
              value={input}
              disabled={!ready || sending}
              rows={2}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button className="btn primary" onClick={() => void send()} disabled={!ready || sending || !input.trim()}>
              {sending ? <span className="spin" /> : <Send size={15} />} Send
            </button>
          </div>
          <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
            Enter sends · Shift+Enter adds a new line · Only this question + the hardware summary below are sent.
          </div>
        </Card>

        <div className="stack">
          <Card title="Context sent with each question" icon={<Sparkles size={15} />} sub="Built locally from the same data as your dashboard">
            <pre className="context-pre">{context || 'Loading device data…'}</pre>
            <div className="row wrap" style={{ gap: 6, marginTop: 10 }}>
              <span className="chip good">No serial number</span>
              <span className="chip good">No device ID</span>
              <span className="chip">No account</span>
            </div>
          </Card>
          <Card title="Privacy" icon={<KeyRound size={15} />}>
            <div className="muted" style={{ fontSize: 12.5 }}>
              Vantage Free has no analytics and makes no background calls. The only network request is the one you
              trigger with Send, and it goes straight to your configured endpoint. Your API key stays in
              <code className="code" style={{ marginLeft: 4 }}>%APPDATA%\VantageFree\ai.json</code> and is only attached
              to that request.
            </div>
            {demo && (
              <div style={{ marginTop: 10 }}>
                <Notice>Preview mode: the desktop bridge is not available, so chat is disabled in the browser preview.</Notice>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
