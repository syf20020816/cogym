import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, toggleSet, endSession } from '../lib/store';
import { sessionVolume, MUSCLE_LABELS, TIER_LABELS } from '../lib/domain';
import type { Tier } from '../lib/types';
import { Ring, Sheet, useToast } from '../components/ui';
import { IconCheck, IconHeart } from '../components/Icon';
import ExerciseMedia from '../components/ExerciseMedia';
import ExerciseDetailSheet from '../components/ExerciseDetailSheet';
import Adjuster from '../components/SetAdjuster';
import TrainingPlan from './TrainingPlan';
import type { Exercise } from '../lib/types';

const TIER_COLORS: Record<Tier, string> = { down: 'var(--cool)', normal: 'var(--accent)', up: 'var(--warn)' };

function useNow(intervalMs: number, active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [active, intervalMs]);
  return now;
}

export default function Workout() {
  const nav = useNavigate();
  const toast = useToast();
  const sessions = useStore((d) => d.sessions);
  const exercises = useStore((d) => d.exercises);
  const session = [...sessions].reverse().find((s) => !s.endedAt);

  const byId = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [restTotal, setRestTotal] = useState(90);
  const [finishOpen, setFinishOpen] = useState(false);
  const [detail, setDetail] = useState<Exercise | null>(null);
  const [hr, setHr] = useState(96);
  const restEndRef = useRef(restEnd);
  restEndRef.current = restEnd;

  const now = useNow(250, !!session);

  // 模拟 BLE 心率（0x180D 标准服务演示数据）
  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => {
      setHr((h) => Math.round(Math.max(88, Math.min(168, h + (Math.random() - 0.45) * 7))));
    }, 1500);
    return () => clearInterval(t);
  }, [session?.id]);

  useEffect(() => {
    if (restEnd && now >= restEnd) {
      setRestEnd(null);
      toast('休息结束，开始下一组', 'ok');
      if ('vibrate' in navigator) navigator.vibrate?.(120);
    }
  }, [now, restEnd]);

  if (!session) {
    return <TrainingPlan />;
  }

  // 按动作分组
  const groups: { exerciseId: string; sets: typeof session.sets }[] = [];
  for (const st of session.sets) {
    const g = groups.find((x) => x.exerciseId === st.exerciseId);
    if (g) g.sets.push(st);
    else groups.push({ exerciseId: st.exerciseId, sets: [st] });
  }

  const doneCount = session.sets.filter((s) => s.done).length;
  const volume = sessionVolume(session.sets);
  const elapsed = Math.floor((now - session.startedAt) / 1000);
  const restLeft = restEnd ? Math.max(0, (restEnd - now) / 1000) : 0;

  const complete = (exerciseId: string, setIdx: number, w: number, r: number, restSec: number) => {
    toggleSet(session.id, exerciseId, setIdx, { weightKg: w, reps: r });
    setRestTotal(restSec);
    setRestEnd(Date.now() + restSec * 1000);
  };

  const addRestTime = () => {
    setRestEnd((prev) => (prev ? prev + 30_000 : prev));
    setRestTotal((t) => t + 30);
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">训练中</div>
          <div className="page-sub">
            <span style={{ color: TIER_COLORS[session.tier] }}>{TIER_LABELS[session.tier]}档</span>
            {' · '}<span className="mono">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>
          </div>
        </div>
        <button className="btn ghost sm" onClick={() => setFinishOpen(true)}>结束训练</button>
      </header>

      {/* 心率 + 进度 */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Ring value={doneCount / Math.max(1, session.sets.length)} size={76}>
          <div className="mono" style={{ fontSize: 17, fontWeight: 600 }}>{doneCount}/{session.sets.length}</div>
          <div style={{ fontSize: 10, color: 'var(--text-3)' }}>组</div>
        </Ring>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--danger)' }}>
              <IconHeart size={15} />
              <span className="big-num pulse" style={{ fontSize: 30 }}>{hr}</span>
              <span style={{ fontSize: 11, color: 'var(--text-3)' }}>bpm</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>BLE 心率带 · 实时</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="big-num" style={{ fontSize: 22, color: 'var(--accent)' }}>{volume.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: 'var(--text-3)' }}>总容量 kg</div>
          </div>
        </div>
      </div>

      {/* 休息计时 */}
      {restEnd && (
        <div className="card" style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 16, borderColor: 'var(--accent-line)', background: 'var(--accent-dim)' }}>
          <Ring value={restLeft / restTotal} size={64} stroke={5}>
            <div className="mono" style={{ fontSize: 16, fontWeight: 600 }}>{Math.ceil(restLeft)}</div>
          </Ring>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>组间休息</div>
            <div style={{ fontSize: 12, color: 'var(--text-2)' }}>呼吸放松，准备下一组</div>
          </div>
          <button className="btn sm" onClick={addRestTime}>延长30s</button>
          <button className="btn ghost sm" onClick={() => setRestEnd(null)}>跳过</button>
        </div>
      )}

      {/* 动作组 */}
      {groups.map((g) => {
        const e = byId.get(g.exerciseId);
        if (!e) return null;
        const allDone = g.sets.every((s) => s.done);
        return (
          <div key={g.exerciseId}>
            <div
              className="section-label"
              style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
              onClick={() => setDetail(e)}
            >
              <ExerciseMedia exerciseId={e.id} muscle={e.primaryMuscle} size={34} />
              <span style={{ textTransform: 'none', letterSpacing: 0, fontSize: 13, color: allDone ? 'var(--accent)' : 'var(--text)' }}>
                {e.name}
              </span>
              {allDone && <IconCheck size={14} />}
            </div>
            <div className="card" style={{ padding: '6px 14px' }}>
              {g.sets.map((st) => (
                <SetRow
                  key={st.setIdx}
                  set={st}
                  onComplete={(w, r) => complete(st.exerciseId, st.setIdx, w, r, 90)}
                />
              ))}
            </div>
          </div>
        );
      })}

      <Sheet open={finishOpen} onClose={() => setFinishOpen(false)} title="结束训练">
        <div style={{ fontSize: 13.5, color: 'var(--text-2)', marginBottom: 6 }}>
          本次完成 <b style={{ color: 'var(--text)' }}>{doneCount}</b> 组，总容量{' '}
          <b className="mono" style={{ color: 'var(--accent)' }}>{volume.toLocaleString()} kg</b>
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-3)', marginBottom: 20 }}>
          完成后记录将写入本地，并更新各动作的历史最佳表现。
        </div>
        <button
          className="btn block"
          onClick={() => {
            endSession(session.id);
            setFinishOpen(false);
            toast('训练已保存', 'ok');
            nav('/stats');
          }}
        >
          保存并结束
        </button>
        <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => setFinishOpen(false)}>继续训练</button>
      </Sheet>

      <ExerciseDetailSheet exercise={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

function SetRow({ set, onComplete }: {
  set: { setIdx: number; weightKg: number; reps: number; done: boolean };
  onComplete: (w: number, r: number) => void;
}) {
  const [w, setW] = useState(set.weightKg);
  const [r, setR] = useState(set.reps);
  return (
    <div className="row" style={{ opacity: set.done ? 0.55 : 1 }}>
      <div className="mono" style={{ width: 22, color: 'var(--text-3)', fontSize: 12 }}>{set.setIdx}</div>
      <Adjuster value={w} onChange={setW} stepVal={2.5} unit="kg" width={100} disabled={set.done} />
      <span style={{ color: 'var(--text-3)', fontSize: 12, flexShrink: 0 }}>×</span>
      <Adjuster value={r} onChange={setR} stepVal={1} unit="次" width={88} disabled={set.done} />
      <div style={{ flex: 1 }} />
      <button
        className={set.done ? 'btn ghost sm' : 'btn sm'}
        style={set.done ? { color: 'var(--accent)' } : {}}
        onClick={() => !set.done && onComplete(w, r)}
      >
        {set.done ? <IconCheck size={15} /> : '完成'}
      </button>
    </div>
  );
}

