import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { IconCheck, IconHome, IconDumbbell, IconLibrary, IconUsers, IconChart, IconInfo, IconX } from './Icon';

/* ---------- Toast ---------- */

interface ToastItem { id: number; text: string; kind: 'ok' | 'error' }
const ToastCtx = createContext<(text: string, kind?: 'ok' | 'error') => void>(() => {});

let toastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const push = useCallback((text: string, kind: 'ok' | 'error' = 'ok') => {
    const id = ++toastId;
    setToasts((t) => [...t.slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.kind === 'ok' ? <IconCheck size={16} /> : <IconInfo size={16} />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ---------- Sheet（底部弹层） ---------- */

export function Sheet({ open, onClose, children, title, height, header, bodyClassName }: { open: boolean; onClose: () => void; children: ReactNode; title?: string; height?: number | string; header?: ReactNode; bodyClassName?: string }) {
  if (!open) return null;
  // portal 到 body：避免被带 transform 动画的页面容器影响 fixed 定位
  // header 固定在顶部不滚动，children 在 sheet-body 内滚动
  return createPortal(
    <>
      <div className="sheet-mask" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" style={height ? { height, maxHeight: '92dvh' } : undefined}>
        <div className="sheet-fixed">
          <div className="sheet-handle" />
          {title && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{title}</div>
              <button onClick={onClose} aria-label="关闭" style={{ color: 'var(--text-3)', padding: 4 }}>
                <IconX size={18} />
              </button>
            </div>
          )}
          {header}
        </div>
        <div className={`sheet-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>
      </div>
    </>,
    document.body,
  );
}

/* ---------- TabBar ---------- */

const TABS = [
  { to: '/', label: '今日', icon: <IconHome size={21} />, end: true },
  { to: '/workout', label: '训练', icon: <IconDumbbell size={21} /> },
  { to: '/library', label: '动作库', icon: <IconLibrary size={21} /> },
  { to: '/gym', label: '健身房', icon: <IconUsers size={21} /> },
  { to: '/stats', label: '数据', icon: <IconChart size={21} /> },
];

export function TabBar() {
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end as boolean | undefined} className={({ isActive }) => (isActive ? 'active' : '')}>
          {t.icon}
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

/* ---------- 环形进度 ---------- */

export function Ring({ value, size = 72, stroke = 6, color = 'var(--accent)', track = 'var(--line)', children }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
}
