import type { Exercise, ExerciseGroup, Muscle, PlanItem, Tier, SleepDaily } from './types';

/** 单个训练日动作数量硬上限（F2-9，全链路强制） */
export const PLAN_CAPACITY = 12;

/** 用户自定义动作组数量上限（默认 8 组之外） */
export const CUSTOM_GROUP_LIMIT = 4;

/** 8 个默认动作组：覆盖全部 12 个肌群标签 */
export const DEFAULT_EXERCISE_GROUPS: { id: string; name: string; muscles: Muscle[] }[] = [
  { id: 'grp_chest', name: '胸', muscles: ['chest'] },
  { id: 'grp_back', name: '背', muscles: ['back'] },
  { id: 'grp_shoulders', name: '肩', muscles: ['shoulders'] },
  { id: 'grp_arms', name: '手臂', muscles: ['biceps', 'triceps', 'forearms'] },
  { id: 'grp_legs', name: '腿', muscles: ['quads', 'hamstrings', 'calves'] },
  { id: 'grp_glutes', name: '臀', muscles: ['glutes'] },
  { id: 'grp_abs', name: '腹', muscles: ['abs'] },
  { id: 'grp_cardio', name: '有氧', muscles: ['cardio'] },
];

export function buildDefaultExerciseGroups(): ExerciseGroup[] {
  return DEFAULT_EXERCISE_GROUPS.map((g) => ({
    ...g,
    muscles: [...g.muscles],
    exerciseIds: [],
    isDefault: true,
    createdAt: 0,
  }));
}

/** 找到某肌群标签对应的默认动作组 id */
export function groupIdForMuscle(muscle: Muscle): string {
  const hit = DEFAULT_EXERCISE_GROUPS.find((g) => g.muscles.includes(muscle));
  return hit ? hit.id : DEFAULT_EXERCISE_GROUPS[0].id;
}

export function assertCapacity(count: number, add = 0) {
  return count + add <= PLAN_CAPACITY;
}

/** 组合视图：手臂 / 腿（F2-1，视图而非枚举） */
export const MUSCLE_LABELS: Record<Muscle, string> = {
  chest: '胸', back: '背', shoulders: '肩', biceps: '二头', triceps: '三头', forearms: '小臂',
  abs: '腹', glutes: '臀', quads: '股四头', hamstrings: '股二', calves: '小腿', cardio: '有氧',
};

export const COMBO_VIEWS: { key: string; label: string; muscles: Muscle[] }[] = [
  { key: 'arms', label: '手臂', muscles: ['biceps', 'triceps', 'forearms'] },
  { key: 'legs', label: '腿', muscles: ['quads', 'hamstrings', 'glutes', 'calves'] },
];

export const TIER_LABELS: Record<Tier, string> = { down: '降级', normal: '普通', up: '升级' };

/* ---------- 周计划日期工具 ---------- */

export const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

/** 1 = 周一 ... 7 = 周日 */
export function isoWeekday(date = new Date()) {
  const w = date.getDay();
  return w === 0 ? 7 : w;
}

export function weekdayLabel(weekday: number) {
  return `周${WEEKDAY_LABELS[weekday - 1]}`;
}

export function startOfWeek(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (isoWeekday(d) - 1));
  return d;
}

export function weekDates(base = new Date()) {
  const start = startOfWeek(base);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { weekday: i + 1, date: d };
  });
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** F3-1 三档转换：输入普通档计划，产出目标档位计划 */
export function applyTier(items: PlanItem[], exercises: Exercise[], tier: Tier): PlanItem[] {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  if (tier === 'normal') return items;

  if (tier === 'down') {
    let removed = false;
    const out: PlanItem[] = [];
    for (const it of items) {
      const e = byId.get(it.exerciseId);
      // 删除 1 个辅助动作（最后一个孤立动作）
      if (!removed && e?.mechanic === 'isolation' && out.filter((o) => byId.get(o.exerciseId)?.mechanic === 'compound').length >= 2) {
        removed = true;
        continue;
      }
      const isCompound = e?.mechanic === 'compound';
      out.push({
        ...it,
        sets: isCompound ? Math.max(1, it.sets - 1) : it.sets,
        weightKg: isCompound ? +(it.weightKg * 0.875).toFixed(1) : it.weightKg,
        setOverrides: isCompound ? undefined : it.setOverrides,
        rir: 3,
        note: '降级：重量约为上次 87.5%，RIR 3，不力竭',
      });
    }
    return out.slice(0, PLAN_CAPACITY);
  }

  // up
  const out = items.map((it) => {
    const e = byId.get(it.exerciseId);
    const isCompound = e?.mechanic === 'compound';
    return {
      ...it,
      sets: isCompound ? it.sets + 1 : it.sets,
      weightKg: isCompound ? +(it.weightKg * 1.05).toFixed(1) : it.weightKg,
      setOverrides: isCompound ? undefined : it.setOverrides,
      rir: 1,
      note: isCompound ? '升级：首组 top set 105%，后续组 80% back-off' : undefined,
    };
  });
  return out.slice(0, PLAN_CAPACITY);
}

/** F3-1 硬性风控：组数上限 */
export function checkSetCaps(items: PlanItem[], exercises: Exercise[]): string[] {
  const warnings: string[] = [];
  const big = new Set<Muscle>(['chest', 'back', 'quads']);
  const perMuscle = new Map<Muscle, number>();
  for (const it of items) {
    const e = exercises.find((x) => x.id === it.exerciseId);
    if (!e) continue;
    perMuscle.set(e.primaryMuscle, (perMuscle.get(e.primaryMuscle) ?? 0) + it.sets);
  }
  for (const [m, sets] of perMuscle) {
    const cap = big.has(m) ? 20 : 12;
    if (sets > cap) warnings.push(`${MUSCLE_LABELS[m]}总组数 ${sets} 超出上限 ${cap}`);
  }
  return warnings;
}

/** F5-4 状态分：基于近 28 天基线的简化实现 */
export function recoveryScore(sleep: SleepDaily[], subjective = 3): { score: number; missing: string[]; suggestion: Tier } {
  const missing: string[] = [];
  if (sleep.length === 0) return { score: 50, missing: ['sleep', 'hrv', 'rhr'], suggestion: 'normal' };

  const recent = sleep[sleep.length - 1];
  const base = sleep.slice(-28);

  const z = (v: number, arr: number[]) => {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length) || 1;
    return Math.max(-2, Math.min(2, (v - mean) / sd));
  };

  const hrvZ = (z(recent.hrvMs, base.map((s) => s.hrvMs)) + 2) / 4;
  const rhrZ = 1 - (z(recent.rhrBpm, base.map((s) => s.rhrBpm)) + 2) / 4;
  const sleepScore = Math.min(1, recent.sleepMin / 450);
  const subj = (subjective - 1) / 4;

  const score = Math.round(100 * (0.35 * hrvZ + 0.2 * rhrZ + 0.25 * sleepScore + 0.2 * subj));
  const clamped = Math.max(0, Math.min(100, score));
  return { score: clamped, missing, suggestion: clamped < 40 ? 'down' : clamped > 75 ? 'up' : 'normal' };
}

/** 组体积估算（kg） */
export function sessionVolume(sets: { weightKg: number; reps: number; done: boolean }[]) {
  return sets.filter((s) => s.done).reduce((a, s) => a + s.weightKg * s.reps, 0);
}

/** Epley 公式估算 1RM */
export function est1RM(weightKg: number, reps: number) {
  if (!weightKg || !reps) return 0;
  return +(weightKg * (1 + reps / 30)).toFixed(1);
}

export const todayStr = () => new Date().toISOString().slice(0, 10);
