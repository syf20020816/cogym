export type Muscle =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms'
  | 'abs' | 'glutes' | 'quads' | 'hamstrings' | 'calves' | 'cardio';

export type Tier = 'down' | 'normal' | 'up';

export interface Profile {
  deviceId: string;
  shortCode: string;
  nickname: string;
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
  birthYear: number;
  goal: 'muscle' | 'fat_loss' | 'strength' | 'keep';
  years: number;
}

export interface Exercise {
  id: string;
  name: string;
  nameEn: string;
  primaryMuscle: Muscle;
  secondaryMuscles: Muscle[];
  equipmentId: string | null;
  mechanic: 'compound' | 'isolation';
  difficulty: 1 | 2 | 3;
  instructions: string[];
  tips: string[];
  source: 'preset' | 'custom' | 'imported';
  customTags: string[];
  /** 最近一次表现（由训练记录推导） */
  lastWeightKg?: number;
  lastReps?: number;
  useCount: number;
}

export interface Equipment {
  id: string;
  name: string;
  aliases: string[];
  bodyParts: Muscle[];
  locationHint: string;
  mode: 'exclusive' | 'shared';
  source: 'preset' | 'custom';
}

export interface PlanSetOverride {
  weightKg: number;
  reps: number;
}

export interface PlanItem {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
  weightKg: number;
  rir: number;
  restSec: number;
  /** 逐组调节后的重量/次数，未设置时沿用上面的统一值 */
  setOverrides?: PlanSetOverride[];
  note?: string;
}

export interface PlanDay {
  id: string;
  name: string;
  muscleFocus: Muscle[];
  tier: Tier;
  items: PlanItem[];
  updatedAt: number;
}

/** 我的动作组：默认 8 组按肌群标签归类，用户最多再创建 4 个自定义组 */
export interface ExerciseGroup {
  id: string;
  name: string;
  /** 默认分组对应的肌群标签（自定义分组为空数组） */
  muscles: Muscle[];
  exerciseIds: string[];
  isDefault: boolean;
  createdAt: number;
}

export interface SessionSet {
  exerciseId: string;
  setIdx: number;
  weightKg: number;
  reps: number;
  done: boolean;
  completedAt?: number;
}

export interface WorkoutSession {
  id: string;
  planDayId: string;
  tier: Tier;
  stateScore: number;
  startedAt: number;
  endedAt?: number;
  sets: SessionSet[];
}

export interface BodyMetric {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct?: number;
  waistCm?: number;
  armCm?: number;
}

export interface SleepDaily {
  date: string;
  sleepMin: number;
  hrvMs: number;
  rhrBpm: number;
}

export interface AiConfig {
  id: string;
  name: string;
  baseUrl: string;
  /** 仅存引用标识，永不入库真正的 Key（本地演示仅存 localStorage 独立键） */
  hasKey: boolean;
  model: string;
  visionModel?: string;
  capabilities: { text: boolean; vision: boolean; stream: boolean };
  timeoutMs: number;
  isDefault: boolean;
}

export type UsageState = 'in_use' | 'free' | 'stale';

export interface EquipmentUsage {
  equipmentId: string;
  holderDeviceId: string;
  holderNickname: string;
  plannedSets: number | null;
  startedAt: number;
  state: UsageState;
}

export interface QueueEntry {
  id: string;
  equipmentId: string;
  deviceId: string;
  nickname: string;
  position: number;
  joinedAt: number;
}

export interface GymRoom {
  id: string;
  name: string;
  code: string;
  members: { deviceId: string; nickname: string; shortCode: string; online: boolean }[];
}

export interface AppData {
  version: number;
  profile: Profile;
  exercises: Exercise[];
  equipment: Equipment[];
  planDays: PlanDay[];
  exerciseGroups: ExerciseGroup[];
  activePlanDayId: string;
  /** 周一至周日（1-7 的字符串键）→ 对应 planDayId，null 表示休息日 */
  weeklyPlan: Record<string, string | null>;
  /** 临时计划（不绑定星期，可随取随用）对应的 planDayId 列表 */
  tempPlanIds: string[];
  sessions: WorkoutSession[];
  bodyMetrics: BodyMetric[];
  sleepDaily: SleepDaily[];
  aiConfigs: AiConfig[];
  aiEnabled: boolean;
  gym: GymRoom;
  usages: EquipmentUsage[];
  queue: QueueEntry[];
}
