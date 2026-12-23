import type { AppData, ExerciseGroup, Equipment, PlanDay, BodyMetric, SleepDaily } from './types';
import { buildDefaultExerciseGroups, groupIdForMuscle, isoWeekday } from './domain';
import { EXERCISE_SEED } from './exerciseData';

export { EXERCISE_SEED };

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** 初始周计划：仅今天安排了示例「背部日」，其余为休息日 */
function buildInitialWeeklyPlan(): Record<string, string | null> {
  const today = isoWeekday();
  return Object.fromEntries(
    [1, 2, 3, 4, 5, 6, 7].map((w) => [String(w), w === today ? 'pd_back' : null]),
  );
}

const shortCode = () => {
  const chars = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export const EQUIPMENT_SEED: Equipment[] = [
  { id: 'eq_lat_pulldown', name: '高位下拉器', aliases: ['下拉器', 'Lat Pulldown'], bodyParts: ['back', 'biceps'], locationHint: '器械区 A 排 03', mode: 'exclusive', source: 'preset' },
  { id: 'eq_seated_row', name: '坐姿划船机', aliases: ['划船机', 'Seated Row'], bodyParts: ['back', 'biceps'], locationHint: '器械区 A 排 05', mode: 'exclusive', source: 'preset' },
  { id: 'eq_leg_press', name: '腿举机', aliases: ['倒蹬机', 'Leg Press'], bodyParts: ['quads', 'glutes'], locationHint: '器械区 C 排 01', mode: 'exclusive', source: 'preset' },
  { id: 'eq_smith', name: '史密斯架', aliases: ['Smith Machine'], bodyParts: ['chest', 'shoulders', 'quads'], locationHint: '自由重量区', mode: 'exclusive', source: 'preset' },
  { id: 'eq_cable', name: '龙门架', aliases: ['绳索架', 'Cable Crossover'], bodyParts: ['chest', 'back', 'shoulders'], locationHint: '器械区 B 排', mode: 'shared', source: 'preset' },
  { id: 'eq_bench', name: '可调节哑铃凳', aliases: ['训练凳', 'Bench'], bodyParts: ['chest', 'shoulders'], locationHint: '自由重量区', mode: 'shared', source: 'preset' },
  { id: 'eq_dumbbell', name: '哑铃架', aliases: ['Dumbbells'], bodyParts: ['biceps', 'shoulders', 'chest'], locationHint: '自由重量区', mode: 'shared', source: 'preset' },
  { id: 'eq_pec_deck', name: '蝴蝶机', aliases: ['夹胸机', 'Pec Deck'], bodyParts: ['chest'], locationHint: '器械区 B 排 02', mode: 'exclusive', source: 'preset' },
  { id: 'eq_leg_curl', name: '俯卧腿弯举机', aliases: ['Leg Curl'], bodyParts: ['hamstrings'], locationHint: '器械区 C 排 03', mode: 'exclusive', source: 'preset' },
  { id: 'eq_leg_ext', name: '坐姿腿屈伸机', aliases: ['Leg Extension'], bodyParts: ['quads'], locationHint: '器械区 C 排 02', mode: 'exclusive', source: 'preset' },
  { id: 'eq_squat_rack', name: '深蹲架', aliases: ['Squat Rack'], bodyParts: ['quads', 'glutes'], locationHint: '自由重量区', mode: 'exclusive', source: 'preset' },
  { id: 'eq_assisted', name: '辅助引体机', aliases: ['Assisted Pull-up'], bodyParts: ['back', 'biceps'], locationHint: '器械区 A 排 01', mode: 'exclusive', source: 'preset' },
];


const PLAN_BACK: PlanDay = {
  id: 'pd_back', name: '背部日', muscleFocus: ['back'], tier: 'normal', updatedAt: Date.now(),
  items: [
    { id: 'pi_1', exerciseId: 'Wide-Grip_Lat_Pulldown', sets: 4, reps: 10, weightKg: 50, rir: 2, restSec: 90 },
    { id: 'pi_2', exerciseId: 'Seated_Cable_Rows', sets: 4, reps: 10, weightKg: 55, rir: 2, restSec: 90 },
    { id: 'pi_3', exerciseId: 'Pullups', sets: 3, reps: 8, weightKg: 40, rir: 2, restSec: 90 },
    { id: 'pi_4', exerciseId: 'One-Arm_Dumbbell_Row', sets: 3, reps: 10, weightKg: 24, rir: 2, restSec: 75 },
    { id: 'pi_5', exerciseId: 'Face_Pull', sets: 3, reps: 15, weightKg: 20, rir: 1, restSec: 60 },
  ],
};

/** 初始动作组：8 个默认组，并把示例计划里的动作按标签归入对应组 */
function buildInitialExerciseGroups(): ExerciseGroup[] {
  const groups = buildDefaultExerciseGroups();
  for (const it of PLAN_BACK.items) {
    const e = EXERCISE_SEED.find((x) => x.id === it.exerciseId);
    if (!e) continue;
    const g = groups.find((x) => x.id === groupIdForMuscle(e.primaryMuscle));
    if (g && !g.exerciseIds.includes(e.id)) g.exerciseIds.push(e.id);
  }
  return groups;
}

const daysAgo = (n: number) => {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export function buildSeedData(): AppData {
  const bodyMetrics: BodyMetric[] = Array.from({ length: 10 }, (_, i) => ({
    id: `bm_${i}`,
    date: daysAgo((9 - i) * 4),
    weightKg: +(74.8 - i * 0.22 + (i % 3) * 0.1).toFixed(1),
    bodyFatPct: +(19.5 - i * 0.15).toFixed(1),
    waistCm: +(84 - i * 0.2).toFixed(1),
    armCm: 34.5,
  }));

  const sleepDaily: SleepDaily[] = Array.from({ length: 28 }, (_, i) => ({
    date: daysAgo(27 - i),
    sleepMin: 390 + Math.round(Math.sin(i / 3) * 50 + (i % 5) * 8),
    hrvMs: Math.round(52 + Math.sin(i / 4) * 12 + (i % 4) * 2),
    rhrBpm: Math.round(58 - Math.sin(i / 5) * 4 - (i % 3)),
  }));

  return {
    version: 1,
    profile: {
      deviceId: crypto.randomUUID(),
      shortCode: shortCode(),
      nickname: '我',
      sex: 'male', heightCm: 176, weightKg: 73.2, birthYear: 1996,
      goal: 'muscle', years: 2,
    },
    exercises: EXERCISE_SEED,
    equipment: EQUIPMENT_SEED,
    planDays: [PLAN_BACK],
    exerciseGroups: buildInitialExerciseGroups(),
    activePlanDayId: 'pd_back',
    weeklyPlan: buildInitialWeeklyPlan(),
    tempPlanIds: [],
    sessions: [],
    bodyMetrics,
    sleepDaily,
    aiConfigs: [{
      id: 'ai_default', name: '我的 AI（未配置）', baseUrl: '', hasKey: false,
      model: 'gpt-4o-mini', capabilities: { text: true, vision: true, stream: false },
      timeoutMs: 20000, isDefault: true,
    }],
    aiEnabled: false,
    gym: {
      id: 'gym_1', name: 'XX 健身 徐汇店', code: 'K7M2QX',
      members: [
        { deviceId: 'dev_me', nickname: '我', shortCode: 'SELF01', online: true },
        { deviceId: 'dev_a', nickname: '阿哲', shortCode: 'AZ3K9P', online: true },
        { deviceId: 'dev_b', nickname: '老周', shortCode: 'LZ8Q2M', online: false },
      ],
    },
    usages: [
      { equipmentId: 'eq_squat_rack', holderDeviceId: 'dev_a', holderNickname: '阿哲', plannedSets: 2, startedAt: Date.now() - 8 * 60_000, state: 'in_use' },
    ],
    queue: [],
  };
}
