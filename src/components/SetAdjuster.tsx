import { IconMinus, IconPlus } from './Icon';

export default function Adjuster({ value, onChange, stepVal, unit, width, disabled }: {
  value: number; onChange: (v: number) => void; stepVal: number; unit: string; width: number; disabled?: boolean;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, width, flexShrink: 0 }}>
      <button
        className="btn ghost sm"
        style={{ padding: 0, width: 28, height: 34, flexShrink: 0 }}
        disabled={disabled}
        onClick={() => onChange(Math.max(0, +(value - stepVal).toFixed(1)))}
        aria-label="减少"
      >
        <IconMinus size={12} />
      </button>
      <div style={{ textAlign: 'center', flex: 1, minWidth: 34 }}>
        <div className="mono" style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.2 }}>{value}</div>
        <div style={{ fontSize: 9.5, color: 'var(--text-3)' }}>{unit}</div>
      </div>
      <button
        className="btn ghost sm"
        style={{ padding: 0, width: 28, height: 34, flexShrink: 0 }}
        disabled={disabled}
        onClick={() => onChange(+(value + stepVal).toFixed(1))}
        aria-label="增加"
      >
        <IconPlus size={12} />
      </button>
    </div>
  );
}
