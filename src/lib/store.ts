import { useSyncExternalStore } from 'react';
import type { AppData, ExerciseGroup, PlanItem, PlanDay, Muscle, Tier, QueueEntry, EquipmentUsage, BodyMetric, AiConfig, Profile } from './types';
import { buildSeedData, uid, EXERCISE_SEED } from './seed';
import {
  assertCapacity, PLAN_CAPACITY, todayStr, isoWeekday,
  buildDefaultExerciseGroups, groupIdForMuscle, CUSTOM_GROUP_LIMIT,
} from './domain';

type PlanItemDraft = Omit<PlanItem, 'id'>;

const KEY = 'cogym:v1';
const LEGACY_KEY = 'cogym:v1';

/** 旧版 ex_* 动作 id 到 free-exercise-db 目录名的映射，用于老本地数据无损迁移 */
const LEGACY_EXERCISE_ID_MAP: Record<string, string> = {
  ex_lat_pulldown: 'Wide-Grip_Lat_Pulldown',
  ex_seated_row: 'Seated_Cable_Rows',
  ex_pullup_assisted: 'Pullups',
  ex_db_row: 'One-Arm_Dumbbell_Row',
  ex_face_pull: 'Face_Pull',
  ex_bench_press: 'Barbell_Bench_Press_-_Medium_Grip',
  ex_incline_db: 'Incline_Dumbbell_Press',
  ex_pec_deck: 'Butterfly',
  ex_cable_fly: 'Cable_Crossover',
  ex_ohp: 'Seated_Dumbbell_Press',
  ex_lateral_raise: 'Side_Lateral_Raise',
  ex_smith_squat: 'Smith_Machine_Squat',
  ex_squat: 'Barbell_Squat',
  ex_leg_press: 'Leg_Press',
  ex_leg_curl: 'Lying_Leg_Curls',
  ex_leg_ext: 'Leg_Extensions',
  ex_hip_thrust: 'Barbell_Hip_Thrust',
  ex_calf_raise: 'Standing_Calf_Raises',
  ex_bicep_curl: 'Dumbbell_Bicep_Curl',
  ex_hammer_curl: 'Hammer_Curls',
  ex_tricep_pushdown: 'Triceps_Pushdown',
  ex_overhead_ext: 'Cable_Rope_Overhead_Triceps_Extension',
  ex_plank: 'Plank',
  ex_hanging_raise: 'Hanging_Leg_Raise',
  ex_forearm_curl: 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench',
  ex_treadmill: 'Walking_Treadmill',
};

/** 把旧版硬编码动作替换为新的 120 动作库，并重写计划/记录/动作组里的旧 id */
function migrateExerciseLibrary(d: AppData): AppData {
  const exs = Array.isArray(d.exercises) ? d.exercises : [];
  const hasLegacy = exs.some((e) => LEGACY_EXERCISE_ID_MAP[e.id]);
  const hasStalePreset = exs.some(
    (e) => e.source === 'preset' && !EXERCISE_SEED.some((n) => n.id === e.id),
  );
  if (!hasLegacy && !hasStalePreset) return d;
  const mapId = (id: string) => LEGACY_EXERCISE_ID_MAP[id] ?? id;
  const customs = exs.filter((e) => e.source !== 'preset' && !LEGACY_EXERCISE_ID_MAP[e.id]);
  d.exercises = [...EXERCISE_SEED, ...customs];
  d.planDays = (d.planDays ?? []).map((day) => ({
    ...day,
    items: day.items.map((it) => ({ ...it, exerciseId: mapId(it.exerciseId) })),
  }));
  d.sessions = (d.sessions ?? []).map((s) => ({
    ...s,
    sets: s.sets.map((st) => ({ ...st, exerciseId: mapId(st.exerciseId) })),
  }));
  d.exerciseGroups = (d.exerciseGroups ?? []).map((g) => ({
    ...g,
    exerciseIds: Array.from(new Set(g.exerciseIds.map(mapId))),
  }));
  return d;
}

/** 补齐 8 个默认动作组；老数据没有动作组时，把已有计划里的动作按标签同步进去 */
function normalizeExerciseGroups(d: AppData): ExerciseGroup[] {
  const old = Array.isArray(d.exerciseGroups) ? d.exerciseGroups : [];
  const defaults = buildDefaultExerciseGroups().map((def) => {
    const prev = old.find((g) => g.id === def.id);
    if (!prev) return def;
    return { ...def, exerciseIds: Array.isArray(prev.exerciseIds) ? [...prev.exerciseIds] : [] };
  });
  const customs = old
    .filter((g) => !g.isDefault)
    .slice(0, CUSTOM_GROUP_LIMIT)
    .map((g) => ({
      ...g,
      muscles: Array.isArray(g.muscles) ? g.muscles : [],
      exerciseIds: Array.isArray(g.exerciseIds) ? [...g.exerciseIds] : [],
    }));
  const groups = [...defaults, ...customs];
  if (old.length === 0) {
    for (const day of d.planDays ?? []) {
      for (const it of day.items) {
        const ex = d.exercises?.find((e) => e.id === it.exerciseId);
        if (!ex) continue;
        const g = groups.find((x) => x.id === groupIdForMuscle(ex.primaryMuscle));
        if (g && !g.exerciseIds.includes(ex.id)) g.exerciseIds.push(ex.id);
      }
    }
  }
  return groups;
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const data = JSON.parse(raw) as AppData;
      if (data.version === 1) {
        // 老数据迁移：把原来的今日计划挂到本周今天
        if (!data.weeklyPlan) {
          data.weeklyPlan = { [String(isoWeekday())]: data.activePlanDayId || null };
        }
        migrateExerciseLibrary(data);
        data.exerciseGroups = normalizeExerciseGroups(data);
        if (!Array.isArray(data.tempPlanIds)) data.tempPlanIds = [];
        return data;
      }
    }
  } catch {
    // 损坏数据回退到种子
  }
  return buildSeedData();
}

let data: AppData = load();
const listeners = new Set<() => void>();

function emit() {
  localStorage.setItem(KEY, JSON.stringify(data));
  listeners.forEach((l) => l());
}

export function getData() {
  return data;
}

export function update(fn: (d: AppData) => AppData) {
  data = fn(data);
  emit();
}

export function useStore<T>(selector: (d: AppData) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(data),
  );
}

/* ---------- 计划 ---------- */

/** 今天对应的计划（按周计划映射，未安排则为 null 表示休息日） */
export function getTodayPlanDay(d: AppData = data): PlanDay | null {
  const id = d.weeklyPlan?.[String(isoWeekday())];
  if (!id) return null;
  return d.planDays.find((p) => p.id === id) ?? null;
}

export function useTodayPlanDay(): PlanDay | null {
  return useStore((d) => {
    const id = d.weeklyPlan?.[String(isoWeekday())];
    if (!id) return null;
    return d.planDays.find((p) => p.id === id) ?? null;
  });
}

export function createPlanDay(input: { name: string; muscleFocus: Muscle[]; tier?: Tier; items: PlanItemDraft[] }): string {
  const id = `pd_${uid()}`;
  const day: PlanDay = {
    id,
    name: input.name,
    muscleFocus: input.muscleFocus,
    tier: input.tier ?? 'normal',
    items: input.items.map((it) => ({ ...it, id: `pi_${uid()}` })),
    updatedAt: Date.now(),
  };
  update((d) => ({ ...d, planDays: [...d.planDays, day] }));
  return id;
}

export function updatePlanDay(
  planDayId: string,
  patch: { name?: string; muscleFocus?: Muscle[]; tier?: Tier; items?: PlanItemDraft[] },
) {
  update((d) => ({
    ...d,
    planDays: d.planDays.map((p) =>
      p.id === planDayId
        ? {
            ...p,
            ...(patch.name !== undefined ? { name: patch.name } : {}),
            ...(patch.muscleFocus !== undefined ? { muscleFocus: patch.muscleFocus } : {}),
            ...(patch.tier !== undefined ? { tier: patch.tier } : {}),
            ...(patch.items !== undefined
              ? { items: patch.items.map((it) => ({ ...it, id: `pi_${uid()}` })) }
              : {}),
            updatedAt: Date.now(),
          }
        : p,
    ),
  }));
}

/* ---------- 临时计划 ---------- */

/** 临时计划数量上限 */
export const MAX_TEMP_PLANS = 4;

/** 临时计划列表（按 tempPlanIds 顺序） */
export function getTempPlanDays(d: AppData = data): PlanDay[] {
  return (d.tempPlanIds ?? [])
    .map((id) => d.planDays.find((p) => p.id === id))
    .filter((p): p is PlanDay => !!p);
}

/** 把已有 planDay 标记为临时计划；已达上限时返回 false */
export function addTempPlan(planDayId: string): boolean {
  const ids = data.tempPlanIds ?? [];
  if (ids.includes(planDayId)) return true;
  if (ids.length >= MAX_TEMP_PLANS) return false;
  update((d) => ({
    ...d,
    tempPlanIds: [...(d.tempPlanIds ?? []), planDayId],
  }));
  return true;
}

/** 删除临时计划（连同 planDay 一起清理） */
export function deleteTempPlan(planDayId: string) {
  update((d) => ({
    ...d,
    tempPlanIds: (d.tempPlanIds ?? []).filter((id) => id !== planDayId),
    planDays: d.planDays.filter((p) => p.id !== planDayId),
    activePlanDayId: d.activePlanDayId === planDayId ? '' : d.activePlanDayId,
  }));
}

/** 把某个 planDay 挂到周一至周日的某一天（planDayId 为 null 表示设为休息日） */
export function assignWeekday(weekday: number, planDayId: string | null) {
  update((d) => ({
    ...d,
    weeklyPlan: { ...d.weeklyPlan, [String(weekday)]: planDayId },
    activePlanDayId: weekday === isoWeekday() ? (planDayId ?? '') : d.activePlanDayId,
  }));
}

/** 把某天的计划删除并设为休息日（没有其他日期引用时一并清理 planDay） */
export function deletePlanForWeekday(weekday: number) {
  update((d) => {
    const key = String(weekday);
    const id = d.weeklyPlan?.[key];
    const weeklyPlan = { ...d.weeklyPlan, [key]: null };
    if (!id) return { ...d, weeklyPlan };
    const stillUsed = Object.values(weeklyPlan).some((v) => v === id);
    const planDays = stillUsed ? d.planDays : d.planDays.filter((p) => p.id !== id);
    const activePlanDayId = d.activePlanDayId === id && !stillUsed ? '' : d.activePlanDayId;
    return { ...d, weeklyPlan, planDays, activePlanDayId };
  });
}

export function setTier(planDayId: string, tier: Tier) {
  update((d) => ({
    ...d,
    planDays: d.planDays.map((p) => (p.id === planDayId ? { ...p, tier, updatedAt: Date.now() } : p)),
  }));
}

/** 返回 null 表示成功，否则返回错误文案（12 上限强制） */
export function addToPlan(planDayId: string, exerciseId: string): string | null {
  let error: string | null = null;
  update((d) => {
    const day = d.planDays.find((p) => p.id === planDayId);
    if (!day) return d;
    if (day.items.some((i) => i.exerciseId === exerciseId)) {
      error = '该动作已在今日计划中';
      return d;
    }
    if (!assertCapacity(day.items.length, 1)) {
      error = `今日动作已满 ${PLAN_CAPACITY} 个，需先移除一个`;
      return d;
    }
    const ex = d.exercises.find((e) => e.id === exerciseId);
    const item: PlanItem = {
      id: `pi_${uid()}`,
      exerciseId,
      sets: 3,
      reps: ex?.lastReps ?? 10,
      weightKg: ex?.lastWeightKg ?? 0,
      rir: 2,
      restSec: 90,
    };
    return {
      ...d,
      planDays: d.planDays.map((p) =>
        p.id === planDayId ? { ...p, items: [...p.items, item], updatedAt: Date.now() } : p,
      ),
    };
  });
  return error;
}

export function removeFromPlan(planDayId: string, itemId: string) {
  update((d) => ({
    ...d,
    planDays: d.planDays.map((p) =>
      p.id === planDayId ? { ...p, items: p.items.filter((i) => i.id !== itemId) } : p,
    ),
  }));
}

/** 更新单个计划动作的组数 / 次数 / 重量 / 逐组设置 */
export function updatePlanItem(
  planDayId: string,
  itemId: string,
  patch: Partial<Pick<PlanItem, 'sets' | 'reps' | 'weightKg' | 'rir' | 'restSec' | 'setOverrides'>>,
) {
  update((d) => ({
    ...d,
    planDays: d.planDays.map((p) =>
      p.id === planDayId
        ? {
            ...p,
            items: p.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            updatedAt: Date.now(),
          }
        : p,
    ),
  }));
}

export function reorderPlan(planDayId: string, from: number, to: number) {
  update((d) => ({
    ...d,
    planDays: d.planDays.map((p) => {
      if (p.id !== planDayId) return p;
      const items = [...p.items];
      const [moved] = items.splice(from, 1);
      items.splice(to, 0, moved);
      return { ...p, items };
    }),
  }));
}

/* ---------- 我的动作组 ---------- */

/** 返回 null 表示成功，否则返回错误文案 */
export function addExerciseToGroup(groupId: string, exerciseId: string): string | null {
  let error: string | null = null;
  update((d) => {
    const group = d.exerciseGroups.find((g) => g.id === groupId);
    if (!group) {
      error = '动作组不存在';
      return d;
    }
    if (group.exerciseIds.includes(exerciseId)) {
      error = `该动作已在「${group.name}」动作组中`;
      return d;
    }
    return {
      ...d,
      exerciseGroups: d.exerciseGroups.map((g) =>
        g.id === groupId ? { ...g, exerciseIds: [...g.exerciseIds, exerciseId] } : g,
      ),
    };
  });
  return error;
}

/** 按动作主肌群标签自动归入对应的默认动作组 */
export function addExerciseToAutoGroup(exerciseId: string): string | null {
  const ex = data.exercises.find((e) => e.id === exerciseId);
  if (!ex) return '动作不存在';
  return addExerciseToGroup(groupIdForMuscle(ex.primaryMuscle), exerciseId);
}

/** 把动作按标签同步进默认动作组（创建计划后调用，已存在则跳过） */
export function syncExercisesToTagGroups(exerciseIds: string[]) {
  update((d) => {
    const groups = d.exerciseGroups.map((g) => ({ ...g, exerciseIds: [...g.exerciseIds] }));
    let changed = false;
    for (const id of exerciseIds) {
      const ex = d.exercises.find((e) => e.id === id);
      if (!ex) continue;
      const g = groups.find((x) => x.id === groupIdForMuscle(ex.primaryMuscle));
      if (g && !g.exerciseIds.includes(id)) {
        g.exerciseIds.push(id);
        changed = true;
      }
    }
    return changed ? { ...d, exerciseGroups: groups } : d;
  });
}

export function removeExerciseFromGroup(groupId: string, exerciseId: string) {
  update((d) => ({
    ...d,
    exerciseGroups: d.exerciseGroups.map((g) =>
      g.id === groupId ? { ...g, exerciseIds: g.exerciseIds.filter((id) => id !== exerciseId) } : g,
    ),
  }));
}

export function createExerciseGroup(name: string): { id?: string; error?: string } {
  const trimmed = name.trim();
  if (!trimmed) return { error: '请填写动作组名称' };
  if (data.exerciseGroups.some((g) => g.name === trimmed)) return { error: '已有同名动作组' };
  if (data.exerciseGroups.filter((g) => !g.isDefault).length >= CUSTOM_GROUP_LIMIT) {
    return { error: `最多创建 ${CUSTOM_GROUP_LIMIT} 个自定义动作组` };
  }
  const id = `grp_custom_${uid()}`;
  const group: ExerciseGroup = {
    id, name: trimmed, muscles: [], exerciseIds: [], isDefault: false, createdAt: Date.now(),
  };
  update((d) => ({ ...d, exerciseGroups: [...d.exerciseGroups, group] }));
  return { id };
}

/** 返回 null 表示成功，否则返回错误文案（默认组不可删除） */
export function deleteExerciseGroup(groupId: string): string | null {
  const group = data.exerciseGroups.find((g) => g.id === groupId);
  if (!group) return '动作组不存在';
  if (group.isDefault) return '默认动作组不可删除';
  update((d) => ({ ...d, exerciseGroups: d.exerciseGroups.filter((g) => g.id !== groupId) }));
  return null;
}

/* ---------- 训练执行 ---------- */

export function startSession(planDayId: string, tier: Tier, stateScore: number, items: PlanItem[]) {
  const session = {
    id: `ss_${uid()}`,
    planDayId,
    tier,
    stateScore,
    startedAt: Date.now(),
    sets: items.flatMap((it) =>
      Array.from({ length: it.sets }, (_, i) => {
        const override = it.setOverrides?.[i];
        return {
          exerciseId: it.exerciseId,
          setIdx: i + 1,
          weightKg: override?.weightKg ?? it.weightKg,
          reps: override?.reps ?? it.reps,
          done: false,
        };
      }),
    ),
  };
  update((d) => ({ ...d, sessions: [...d.sessions, session] }));
  return session.id;
}

export function toggleSet(sessionId: string, exerciseId: string, setIdx: number, patch?: { weightKg?: number; reps?: number }) {
  update((d) => ({
    ...d,
    sessions: d.sessions.map((s) =>
      s.id === sessionId
        ? {
            ...s,
            sets: s.sets.map((st) =>
              st.exerciseId === exerciseId && st.setIdx === setIdx
                ? { ...st, ...patch, done: patch ? true : !st.done, completedAt: Date.now() }
                : st,
            ),
          }
        : s,
    ),
  }));
}

export function endSession(sessionId: string) {
  update((d) => ({
    ...d,
    sessions: d.sessions.map((s) => (s.id === sessionId ? { ...s, endedAt: Date.now() } : s)),
    exercises: d.exercises.map((e) => {
      const done = d.sessions
        .find((s) => s.id === sessionId)
        ?.sets.filter((st) => st.exerciseId === e.id && st.done);
      if (!done?.length) return e;
      const best = done.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
      return { ...e, lastWeightKg: best.weightKg, lastReps: best.reps, useCount: e.useCount + done.length };
    }),
  }));
}

/* ---------- 身体数据 ---------- */

export function updateProfile(patch: Partial<Profile>) {
  update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
}

export function addBodyMetric(m: Omit<BodyMetric, 'id' | 'date'>) {
  update((d) => {
    const entry: BodyMetric = { id: `bm_${uid()}`, date: todayStr(), ...m };
    const rest = d.bodyMetrics.filter((b) => b.date !== entry.date);
    return { ...d, bodyMetrics: [...rest, entry].sort((a, b) => a.date.localeCompare(b.date)) };
  });
}

/* ---------- 健身房 ---------- */

export function checkIn(equipmentId: string, plannedSets: number | null) {
  update((d) => {
    const usage: EquipmentUsage = {
      equipmentId,
      holderDeviceId: d.profile.deviceId,
      holderNickname: d.profile.nickname,
      plannedSets,
      startedAt: Date.now(),
      state: 'in_use',
    };
    const rest = d.usages.filter((u) => !(u.equipmentId === equipmentId && u.holderDeviceId === d.profile.deviceId));
    return { ...d, usages: [...rest, usage] };
  });
}

export function checkOut(equipmentId: string) {
  update((d) => ({
    ...d,
    usages: d.usages.filter(
      (u) => !(u.equipmentId === equipmentId && u.holderDeviceId === d.profile.deviceId),
    ),
  }));
}

export function joinQueue(equipmentId: string): string | null {
  let err: string | null = null;
  update((d) => {
    if (d.queue.some((q) => q.equipmentId === equipmentId && q.deviceId === d.profile.deviceId)) {
      err = '你已在该器械队列中';
      return d;
    }
    const entries = d.queue.filter((q) => q.equipmentId === equipmentId);
    const entry: QueueEntry = {
      id: `q_${uid()}`,
      equipmentId,
      deviceId: d.profile.deviceId,
      nickname: d.profile.nickname,
      position: entries.length + 1,
      joinedAt: Date.now(),
    };
    return { ...d, queue: [...d.queue, entry] };
  });
  return err;
}

export function leaveQueue(equipmentId: string) {
  update((d) => {
    const removed = d.queue.filter((q) => !(q.equipmentId === equipmentId && q.deviceId === d.profile.deviceId));
    // 重新排位
    const reSeq = removed
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map((q) => ({ ...q, position: removed.filter((x) => x.equipmentId === q.equipmentId && x.joinedAt <= q.joinedAt).length }));
    return { ...d, queue: reSeq };
  });
}

/** 模拟队友释放器械（演示碰一碰广播） */
export function simulatePeerRelease(equipmentId: string) {
  update((d) => ({
    ...d,
    usages: d.usages.filter((u) => !(u.equipmentId === equipmentId && u.holderDeviceId !== d.profile.deviceId)),
  }));
}

/* ---------- AI 配置 ---------- */

export function saveAiConfig(cfg: AiConfig) {
  update((d) => {
    const exists = d.aiConfigs.some((c) => c.id === cfg.id);
    return {
      ...d,
      aiConfigs: exists ? d.aiConfigs.map((c) => (c.id === cfg.id ? cfg : c)) : [...d.aiConfigs, cfg],
    };
  });
}

export function setAiEnabled(v: boolean) {
  update((d) => ({ ...d, aiEnabled: v }));
}

/* ---------- 导入导出（F0-4） ---------- */

export function exportData(): string {
  const { ...safe } = data;
  return JSON.stringify({ ...safe, exportedAt: Date.now(), checksum: simpleHash(JSON.stringify(safe)) }, null, 2);
}

function simpleHash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(16);
}

export function importData(json: string): string | null {
  try {
    const parsed = JSON.parse(json);
    if (!parsed.profile || !Array.isArray(parsed.exercises)) return '文件格式不正确';
    const { checksum, exportedAt, ...rest } = parsed;
    if (checksum && checksum !== simpleHash(JSON.stringify(rest))) return '校验和不匹配，文件可能已损坏';
    const next = { ...rest, version: 1 } as AppData;
    next.exerciseGroups = normalizeExerciseGroups(next);
    if (!Array.isArray(next.tempPlanIds)) next.tempPlanIds = [];
    data = next;
    emit();
    return null;
  } catch {
    return '无法解析文件，请选择有效的 cogym 导出文件';
  }
}

export function resetData() {
  data = buildSeedData();
  emit();
}
