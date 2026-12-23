import { useStore, addToPlan, addExerciseToGroup } from '../lib/store';
import { MUSCLE_LABELS, PLAN_CAPACITY, groupIdForMuscle } from '../lib/domain';
import type { Exercise } from '../lib/types';
import { Sheet, useToast } from './ui';
import ExerciseMedia from './ExerciseMedia';
import { IconCheck } from './Icon';

/** 70dvh 动作详情弹窗：大图动画 + 步骤 + 要点，可选「加入今日计划」或「加入我的动作组」 */
export default function ExerciseDetailSheet({ exercise, onClose, planDayId, groupMode }: {
  exercise: Exercise | null;
  onClose: () => void;
  planDayId?: string;
  /** 动作库场景：按标签加入对应的默认动作组 */
  groupMode?: boolean;
}) {
  const toast = useToast();
  const planDays = useStore((d) => d.planDays);
  const exerciseGroups = useStore((d) => d.exerciseGroups);
  const day = planDayId ? planDays.find((p) => p.id === planDayId) : undefined;
  const inPlan = exercise ? (day?.items.some((i) => i.exerciseId === exercise.id) ?? false) : false;
  const full = (day?.items.length ?? 0) >= PLAN_CAPACITY;
  const autoGroup = groupMode && exercise
    ? exerciseGroups.find((g) => g.id === groupIdForMuscle(exercise.primaryMuscle))
    : undefined;
  const inGroup = exercise && autoGroup ? autoGroup.exerciseIds.includes(exercise.id) : false;

  const add = () => {
    if (!exercise || !day) return;
    const err = addToPlan(day.id, exercise.id);
    if (err) toast(err, 'error');
    else {
      toast(`已加入 ${exercise.name} → ${day.name}`, 'ok');
      onClose();
    }
  };

  const addGroup = () => {
    if (!exercise || !autoGroup) return;
    if (inGroup) return;
    const err = addExerciseToGroup(autoGroup.id, exercise.id);
    if (err) toast(err, 'error');
    else {
      toast(`已加入「${autoGroup.name}」动作组`, 'ok');
      onClose();
    }
  };

  return (
    <Sheet
      open={!!exercise}
      onClose={onClose}
      title={exercise?.name}
      height="70dvh"
      header={exercise && (
        <ExerciseMedia exerciseId={exercise.id} muscle={exercise.primaryMuscle} width="100%" height={200} />
      )}
    >
      {exercise && (
        <>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
            <span className="chip accent">{MUSCLE_LABELS[exercise.primaryMuscle]}</span>
            {exercise.secondaryMuscles.map((m) => <span key={m} className="chip">{MUSCLE_LABELS[m]}</span>)}
            <span className="chip">{exercise.mechanic === 'compound' ? '复合' : '孤立'}</span>
            <span className="chip">难度 {exercise.difficulty}/3</span>
            <span className="chip cool">{exercise.nameEn}</span>
          </div>

          {exercise.instructions.length > 0 && (
            <>
              <div className="section-label">动作步骤</div>
              {exercise.instructions.map((s, i) => (
                <div key={i} className="row" style={{ padding: '8px 0' }}>
                  <span className="mono" style={{ color: 'var(--accent)', fontSize: 12, width: 18 }}>{i + 1}</span>
                  <span style={{ fontSize: 13.5 }}>{s}</span>
                </div>
              ))}
            </>
          )}

          {exercise.tips.length > 0 && (
            <>
              <div className="section-label">要点</div>
              {exercise.tips.map((t) => (
                <div key={t} style={{ fontSize: 13, color: 'var(--text-2)', padding: '4px 0 4px 14px', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, color: 'var(--warn)' }}>·</span>{t}
                </div>
              ))}
            </>
          )}

          {exercise.lastWeightKg && (
            <div className="card" style={{ marginTop: 12, padding: '10px 14px', fontSize: 12.5, color: 'var(--text-2)' }}>
              历史最佳：<span className="mono" style={{ color: 'var(--text)' }}>{exercise.lastWeightKg}kg × {exercise.lastReps}</span>
            </div>
          )}

          {!groupMode && planDayId && day && (
            <button className="btn block" style={{ marginTop: 18 }} disabled={inPlan || full} onClick={add}>
              {inPlan ? <><IconCheck size={15} />已在今日计划中</> : full ? `今日动作已满 ${PLAN_CAPACITY} 个` : '加入今日计划'}
            </button>
          )}

          {groupMode && autoGroup && (
            <button className="btn block" style={{ marginTop: 18 }} disabled={inGroup} onClick={addGroup}>
              {inGroup ? <><IconCheck size={15} />已在「{autoGroup.name}」动作组中</> : `加入「${autoGroup.name}」动作组`}
            </button>
          )}
        </>
      )}
    </Sheet>
  );
}
