import React, { createContext, useContext, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/* ---------- formatting ---------- */

export function fmtBytes(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '-';
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 100 ? 0 : digits)} ${units[i]}`;
}

export function fmtMins(m: number | null | undefined): string {
  if (m === null || m === undefined) return '-';
  const h = Math.floor(m / 60);
  const mm = Math.round(m % 60);
  if (h <= 0) return `${mm} min`;
  return `${h} h ${mm.toString().padStart(2, '0')} min`;
}

export function fmtUptime(s: number | null | undefined): string {
  if (!s) return '-';
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, v));
}

/* ---------- toasts ---------- */

type Toast = { id: number; text: string; kind?: 'good' | 'bad' | '' };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useMemo(
    () => (text: string, kind: Toast['kind'] = '') => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t.slice(-3), { id, text, kind }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
    },
    [],
  );
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind || ''}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- primitives ---------- */

export function Card(props: {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  sub?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`card ${props.compact ? 'tight' : ''} ${props.className || ''}`} style={props.style}>
      {(props.title || props.action) && (
        <div className="card-head">
          <div>
            {props.title && (
              <div className="card-title">
                {props.icon}
                {props.title}
              </div>
            )}
            {props.sub && <p className="card-sub">{props.sub}</p>}
          </div>
          {props.action}
        </div>
      )}
      {props.children}
    </div>
  );
}

export function Ring({
  value,
  size = 110,
  stroke = 9,
  color,
  label,
  text,
  small,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  text?: React.ReactNode;
  small?: boolean;
}) {
  const v = clamp(value);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const colorVar = color || 'var(--accent)';
  return (
    <div className={`ring ${small ? 'sm' : ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-soft)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colorVar}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(c * v) / 100} ${c}`}
          style={{ transition: 'stroke-dasharray 0.35s ease' }}
        />
      </svg>
      <div className="ring-center">
        <div className="ring-value" style={{ color: colorVar }}>
          {text ?? `${Math.round(v)}%`}
        </div>
        {label && <div className="ring-label">{label}</div>}
      </div>
    </div>
  );
}

export function Bar({ value, tone }: { value: number; tone?: string }) {
  return (
    <div className={`bar ${tone || ''}`}>
      <i style={{ width: `${clamp(value)}%` }} />
    </div>
  );
}

export function Spark({
  data,
  color = 'var(--accent)',
  fill = true,
}: {
  data: number[];
  color?: string;
  fill?: boolean;
}) {
  const w = 240;
  const h = 46;
  const pts = data.length ? data : [0];
  const max = Math.max(100, ...pts);
  const step = pts.length > 1 ? w / (pts.length - 1) : w;
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - (clamp(p, 0, max) / max) * h).toFixed(1)}`).join(' ');
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {fill && (
        <path
          d={`${path} L${w},${h} L0,${h} Z`}
          fill={color}
          opacity="0.12"
        />
      )}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
  title,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      title={title}
      className={`switch ${checked ? 'on' : ''}`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  );
}

export function Toggle(props: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  desc?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className="set-row">
      <div className="grow">
        <div className="t">{props.title}</div>
        {props.desc && <div className="d">{props.desc}</div>}
      </div>
      <Switch checked={props.checked} onChange={props.onChange} disabled={props.disabled} title={props.title} />
    </div>
  );
}

export function Seg<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} type="button" className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function KV({ k, v, copy }: { k: string; v: React.ReactNode; copy?: string }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  return (
    <div style={{ display: 'contents' }}>
      <div className="k">{k}</div>
      <div className="v">
        <span title={typeof v === 'string' ? v : undefined}>{v}</span>
        {copy !== undefined && copy !== '' && (
          <button
            type="button"
            className="copy-btn"
            title={`Copy ${k}`}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(copy);
                setDone(true);
                toast(`${k} copied`, 'good');
                setTimeout(() => setDone(false), 1400);
              } catch {
                toast('Clipboard is not available', 'bad');
              }
            }}
          >
            {done ? <Check size={13} /> : <Copy size={13} />}
          </button>
        )}
      </div>
    </div>
  );
}

export function Notice({ children, tone }: { children: React.ReactNode; tone?: 'warn' }) {
  return <div className={`notice ${tone || ''}`}>{children}</div>;
}

export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <h3>{title}</h3>
          <button className="btn ghost sm" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
        {footer && <div className="btn-row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- device artwork ---------- */

export function LaptopArt({ className = 'device-art' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 104" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="26" y="6" width="108" height="70" rx="7" fill="currentColor" opacity="0.14" />
      <rect x="26" y="6" width="108" height="70" rx="7" stroke="currentColor" strokeWidth="3.2" />
      <rect x="36" y="16" width="88" height="50" rx="3" fill="currentColor" opacity="0.22" />
      <path d="M10 82h140l-9 13a6 6 0 0 1-5 3H24a6 6 0 0 1-5-3l-9-13Z" fill="currentColor" opacity="0.9" />
      <rect x="62" y="84" width="36" height="4" rx="2" fill="#f4f6f9" opacity="0.75" />
    </svg>
  );
}

export function BatteryGlyph({ percent, charging }: { percent: number; charging?: boolean }) {
  const tone = percent <= 15 ? 'low' : percent <= 40 ? 'mid' : '';
  return (
    <div className={`battery-glyph ${tone}`} title={`${percent}%${charging ? ' charging' : ''}`}>
      <i style={{ width: `${clamp(percent, 2, 100)}%` }} />
    </div>
  );
}

/* ---------- small helpers ---------- */

export function toneForStatus(s: string): 'good' | 'warn' | 'bad' | '' {
  if (s === 'pass' || s === 'good' || s === 'ok') return 'good';
  if (s === 'warn') return 'warn';
  if (s === 'fail' || s === 'bad') return 'bad';
  return '';
}

export function fmtClock(mhz: number | null | undefined): string {
  if (!mhz) return '-';
  if (mhz >= 1000) return `${(mhz / 1000).toFixed(2)} GHz`;
  return `${mhz} MHz`;
}
