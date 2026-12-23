import { useMemo, useState } from 'react';
import { useStore, addBodyMetric } from '../lib/store';
import { sessionVolume, MUSCLE_LABELS } from '../lib/domain';
import { Sheet, useToast } from '../components/ui';
import { IconWeight, IconPlus } from '../components/Icon';

export default function Stats() {
  const toast = useToast();
  const sessions = useStore((d) => d.sessions);
  const bodyMetrics = useStore((d) => d.bodyMetrics);
  const exercises = useStore((d) => d.exercises);
  const sleep = useStore((d) => d.sleepDaily);

  const [addOpen, setAddOpen] = useState(false);
  const [weight, setWeight] = useState('');
  const [fat, setFat] = useState('');
  const [waist, setWaist] = useState('');

  const finished = sessions.filter((s) => s.endedAt);

  // 周视图：近 7 天容量
  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const vol = finished
        .filter((s) => new Date(s.endedAt!).toISOString().slice(0, 10) === key)
        .reduce((a, s) => a + sessionVolume(s.sets), 0);
      return { label: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()], vol };
    });
    return days;
  }, [finished]);

  // 肌群分布（全部已完成训练）
  const muscleDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of finished) {
      for (const st of s.sets) {
        if (!st.done) continue;
        const e = exercises.find((x) => x.id === st.exerciseId);
        if (e) map.set(e.primaryMuscle, (map.get(e.primaryMuscle) ?? 0) + 1);
      }
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [finished, exercises]);

  const latest = bodyMetrics[bodyMetrics.length - 1];
  const weekVol = week.reduce((a, d) => a + d.vol, 0);
  const maxVol = Math.max(1, ...week.map((d) => d.vol));
  const maxDist = Math.max(1, ...muscleDist.map(([, n]) => n));

  const wMin = Math.min(...bodyMetrics.map((b) => b.weightKg)) - 0.5;
  const wMax = Math.max(...bodyMetrics.map((b) => b.weightKg)) + 0.5;

  const linePoints = bodyMetrics.map((b, i) => {
    const x = (i / Math.max(1, bodyMetrics.length - 1)) * 100;
    const y = 100 - ((b.weightKg - wMin) / (wMax - wMin)) * 100;
    return `${x},${y}`;
  }).join(' ');

  const avgSleep = sleep.length ? Math.round(sleep.slice(-7).reduce((a, s) => a + s.sleepMin, 0) / Math.min(7, sleep.length)) : 0;
  const avgHrv = sleep.length ? Math.round(sleep.slice(-7).reduce((a, s) => a + s.hrvMs, 0) / Math.min(7, sleep.length)) : 0;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">数据</div>
          <div className="page-sub">全部数据仅存储在本机</div>
        </div>
        <button className="btn ghost-accent sm" onClick={() => setAddOpen(true)}><IconPlus size={14} />记体重</button>
      </header>

      {/* 概览 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <StatCard label="本周容量" value={weekVol.toLocaleString()} unit="kg" />
        <StatCard label="训练次数" value={String(finished.length)} unit="次" />
        <StatCard label="近 7 天睡眠" value={avgSleep ? `${Math.floor(avgSleep / 60)}h${avgSleep % 60}` : '--'} unit={avgSleep ? 'm' : ''} />
      </div>

      {/* 周容量 */}
      <div className="section-label">近 7 天训练容量</div>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 90 }}>
          {week.map((d, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{
                height: Math.max(4, (d.vol / maxVol) * 68),
                borderRadius: 6,
                background: d.vol > 0 ? 'linear-gradient(180deg, var(--accent), rgba(184,233,134,.35))' : 'var(--line-soft)',
                transition: 'height 0.5s ease',
              }} />
              <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 6 }}>{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 体重趋势 */}
      <div className="section-label">体重趋势 · {latest?.weightKg ?? '--'} kg</div>
      <div className="card" style={{ padding: '16px 12px 8px' }}>
        {bodyMetrics.length > 1 ? (
          <svg viewBox="0 -8 100 116" preserveAspectRatio="none" style={{ width: '100%', height: 110 }}>
            <polyline points={linePoints} fill="none" stroke="var(--accent)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            {bodyMetrics.map((b, i) => {
              const x = (i / Math.max(1, bodyMetrics.length - 1)) * 100;
              const y = 100 - ((b.weightKg - wMin) / (wMax - wMin)) * 100;
              return <circle key={b.id} cx={x} cy={y} r="1.2" fill="var(--accent)" vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
        ) : (
          <div className="empty" style={{ padding: '20px 0' }}>记录两次体重后显示趋势线</div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-3)', padding: '4px 4px 6px' }}>
          <span>{bodyMetrics[0]?.date.slice(5)}</span>
          <span>{latest?.date.slice(5)}</span>
        </div>
      </div>

      {/* 肌群分布 */}
      <div className="section-label">肌群组数分布</div>
      <div className="card">
        {muscleDist.length === 0 && <div className="empty" style={{ padding: '20px 0' }}>完成一次训练后显示分布</div>}
        {muscleDist.map(([m, n]) => (
          <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0' }}>
            <span style={{ width: 48, fontSize: 12, color: 'var(--text-2)' }}>{MUSCLE_LABELS[m as keyof typeof MUSCLE_LABELS]}</span>
            <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'var(--line-soft)', overflow: 'hidden' }}>
              <div style={{ width: `${(n / maxDist) * 100}%`, height: '100%', background: 'var(--accent)', borderRadius: 4, transition: 'width 0.5s ease' }} />
            </div>
            <span className="mono" style={{ width: 30, textAlign: 'right', fontSize: 12 }}>{n}</span>
          </div>
        ))}
        {muscleDist.length > 0 && (
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8 }}>
            参考目标：大肌群每周 12–20 组
          </div>
        )}
      </div>

      {/* 恢复 */}
      <div className="section-label">恢复（近 7 天均值）</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatCard label="平均 HRV" value={String(avgHrv)} unit="ms" />
        <StatCard label="体脂率" value={latest?.bodyFatPct ? String(latest.bodyFatPct) : '--'} unit="%" />
      </div>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="记录今日身体数据">
        <div className="field"><label>体重 kg</label><input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="73.2" /></div>
        <div className="field"><label>体脂率 %（可选）</label><input inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} placeholder="18.5" /></div>
        <div className="field"><label>腰围 cm（可选）</label><input inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="83" /></div>
        <button className="btn block" onClick={() => {
          const w = parseFloat(weight);
          if (!w || w < 20 || w > 300) { toast('请输入有效体重', 'error'); return; }
          addBodyMetric({
            weightKg: w,
            bodyFatPct: parseFloat(fat) || undefined,
            waistCm: parseFloat(waist) || undefined,
          });
          setAddOpen(false); setWeight(''); setFat(''); setWaist('');
          toast('已记录', 'ok');
        }}>保存</button>
      </Sheet>
    </div>
  );
}

function StatCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="card" style={{ padding: '13px 14px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{label}</div>
      <div className="mono" style={{ fontSize: 19, fontWeight: 600 }}>
        {value}<span style={{ fontSize: 11, color: 'var(--text-2)', marginLeft: 2 }}>{unit}</span>
      </div>
    </div>
  );
}
