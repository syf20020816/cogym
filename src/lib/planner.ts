import type { AiConfig, Exercise, ExerciseGroup, Muscle, PlanDay, PlanItem, Profile } from './types';
import { MUSCLE_LABELS, applyTier, groupIdForMuscle, weekdayLabel } from './domain';

export type PlanItemDraft = Omit<PlanItem, 'id'>;

export interface PlanResult {
  action: 'create' | 'update' | 'rest';
  name: string;
  muscleFocus: Muscle[];
  items: PlanItemDraft[];
  note: string;
}

export const AI_KEY_STORAGE = 'cogym:aiKey';

/** 简单多选：把训练重点拼成中文标签，如 胸·三头 */
export function focusLabel(muscles: Muscle[]) {
  return muscles.map((m) => MUSCLE_LABELS[m]).join('·');
}

export function planNameFromFocus(muscles: Muscle[]) {
  return `${focusLabel(muscles)}日`;
}

const GOAL_SCHEME: Record<Profile['goal'], { compound: [number, number]; isolation: [number, number] }> = {
  muscle: { compound: [3, 10], isolation: [3, 12] },
  strength: { compound: [4, 6], isolation: [3, 10] },
  fat_loss: { compound: [3, 12], isolation: [3, 15] },
  keep: { compound: [3, 10], isolation: [3, 12] },
};

/** 根据训练重点从动作库挑选动作并生成组数/次数/重量 */
export function buildPlanItems({
  muscles,
  exercises,
  goal,
  maxExercises = 5,
  intensity = 'normal',
}: {
  muscles: Muscle[];
  exercises: Exercise[];
  goal: Profile['goal'];
  maxExercises?: number;
  intensity?: 'down' | 'normal' | 'up';
}): PlanItemDraft[] {
  if (muscles.length === 0) return [];
  const byUse = [...exercises].sort((a, b) => b.useCount - a.useCount);
  const picked: Exercise[] = [];
  const push = (e?: Exercise) => {
    if (!e) return;
    if (picked.some((p) => p.id === e.id)) return;
    if (picked.length >= maxExercises) return;
    picked.push(e);
  };
  const inFocus = (m: Muscle) => muscles.includes(m);

  // 1. 每个目标肌群先锁定一个主要复合动作
  for (const m of muscles) {
    push(byUse.find((e) => e.primaryMuscle === m && e.mechanic === 'compound'));
  }
  // 2. 目标肌群剩余复合动作
  for (const e of byUse) if (inFocus(e.primaryMuscle) && e.mechanic === 'compound') push(e);
  // 3. 目标肌群孤立动作
  for (const e of byUse) if (inFocus(e.primaryMuscle) && e.mechanic === 'isolation') push(e);
  // 4. 次要肌群复合动作补位
  for (const e of byUse) {
    if (e.mechanic === 'compound' && e.secondaryMuscles.some((m) => inFocus(m))) push(e);
  }

  return planItemsForExercises(picked, goal, intensity);
}

/** 把指定动作列表映射成组数/次数/重量等计划项 */
export function planItemsForExercises(
  picked: Exercise[],
  goal: Profile['goal'],
  intensity: 'down' | 'normal' | 'up' = 'normal',
): PlanItemDraft[] {
  const scheme = GOAL_SCHEME[goal] ?? GOAL_SCHEME.muscle;
  const factor = intensity === 'down' ? 0.875 : intensity === 'up' ? 1.05 : 1;
  const rir = intensity === 'down' ? 3 : intensity === 'up' ? 1 : 2;

  return picked.map((e) => {
    if (e.primaryMuscle === 'cardio') {
      return {
        exerciseId: e.id,
        sets: 1,
        reps: 25,
        weightKg: 0,
        rir,
        restSec: 45,
        note: intensity === 'down' ? '降级：降低强度，保持轻松' : undefined,
      };
    }
    const isCompound = e.mechanic === 'compound';
    const [baseSets, baseReps] = isCompound ? scheme.compound : scheme.isolation;
    let sets = baseSets;
    if (isCompound) sets += intensity === 'down' ? -1 : intensity === 'up' ? 1 : 0;
    return {
      exerciseId: e.id,
      sets: Math.max(1, Math.min(8, sets)),
      reps: baseReps,
      weightKg: e.lastWeightKg ? +(e.lastWeightKg * factor).toFixed(1) : 0,
      rir,
      restSec: isCompound ? 90 : 75,
      note:
        intensity === 'down'
          ? '降级：组数与重量下调，不力竭'
          : intensity === 'up'
            ? '升级：首组 105% top set'
            : undefined,
    };
  });
}

/**
 * 创建计划时默认取动作组（对应肌群标签的默认动作组）里的前 N 个动作；
 * 组内不足时用动作库中同标签的其余动作补齐。
 */
export function pickExercisesFromGroups(
  muscles: Muscle[],
  groups: ExerciseGroup[],
  exercises: Exercise[],
  max = 6,
): Exercise[] {
  if (muscles.length === 0) return [];
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const picked: Exercise[] = [];
  const push = (e?: Exercise) => {
    if (!e || picked.some((p) => p.id === e.id) || picked.length >= max) return;
    picked.push(e);
  };

  const groupIds: string[] = [];
  for (const m of muscles) {
    const gid = groupIdForMuscle(m);
    if (!groupIds.includes(gid)) groupIds.push(gid);
  }
  // 1. 按训练重点顺序，从对应默认动作组依次取动作
  for (const gid of groupIds) {
    const g = groups.find((x) => x.id === gid);
    if (!g) continue;
    for (const id of g.exerciseIds) {
      if (picked.length >= max) break;
      push(byId.get(id));
    }
  }
  // 2. 组内不足时，用同标签的其它动作按使用频次补齐
  const focus = new Set(muscles);
  const rest = [...exercises]
    .filter((e) => focus.has(e.primaryMuscle))
    .sort((a, b) => b.useCount - a.useCount);
  for (const e of rest) {
    if (picked.length >= max) break;
    push(e);
  }
  return picked;
}

const MUSCLE_KEYWORDS: { re: RegExp; muscles: Muscle[] }[] = [
  { re: /手臂|胳膊/, muscles: ['biceps', 'triceps', 'forearms'] },
  { re: /腿|下肢/, muscles: ['quads', 'hamstrings', 'glutes', 'calves'] },
  { re: /臀/, muscles: ['glutes'] },
  { re: /胸/, muscles: ['chest'] },
  { re: /背|划船|引体|下拉/, muscles: ['back'] },
  { re: /肩|三角/, muscles: ['shoulders'] },
  { re: /二头|肱二/, muscles: ['biceps'] },
  { re: /三头|肱三/, muscles: ['triceps'] },
  { re: /小臂|前臂|握力/, muscles: ['forearms'] },
  { re: /腹|核心/, muscles: ['abs'] },
  { re: /股四|大腿前/, muscles: ['quads'] },
  { re: /股二|大腿后|腘绳/, muscles: ['hamstrings'] },
  { re: /小腿/, muscles: ['calves'] },
  { re: /有氧|跑步|爬坡|快走|椭圆/, muscles: ['cardio'] },
];

/** 未指定重点时按星期给一个默认分化 */
const DEFAULT_SPLIT: Record<number, Muscle[]> = {
  1: ['chest', 'triceps'],
  2: ['back', 'biceps'],
  3: ['quads', 'glutes', 'hamstrings'],
  4: ['shoulders', 'abs'],
  5: ['chest', 'back'],
  6: ['biceps', 'triceps', 'shoulders'],
  7: ['quads', 'abs', 'cardio'],
};

function parseMaxExercises(text: string): number {
  const m = text.match(/(\d+(?:\.\d+)?)\s*(分钟|min|小时|h)/i);
  if (!m) return 5;
  const value = parseFloat(m[1]);
  const minutes = /小时|h/i.test(m[2]) ? value * 60 : value;
  if (minutes <= 20) return 3;
  if (minutes <= 35) return 4;
  if (minutes <= 50) return 5;
  return 6;
}

function detectMuscles(text: string): Muscle[] {
  const out: Muscle[] = [];
  for (const k of MUSCLE_KEYWORDS) {
    if (!k.re.test(text)) continue;
    for (const m of k.muscles) if (!out.includes(m)) out.push(m);
  }
  return out;
}

function stripId(items: PlanItem[]): PlanItemDraft[] {
  return items.map(({ id: _id, ...rest }) => rest);
}

/** 本地规则引擎：根据自然语言提示创建/调整计划（AI 未配置或调用失败时兜底） */
export function planByRules({
  prompt,
  weekday,
  day,
  exercises,
  profile,
}: {
  prompt: string;
  weekday: number;
  day: PlanDay | null;
  exercises: Exercise[];
  profile: Profile;
}): PlanResult {
  const text = prompt.trim();
  const label = weekdayLabel(weekday);

  if (/休息|不练|跳过|恢复日/.test(text) && !/恢复训练/.test(text)) {
    return {
      action: 'rest',
      name: day?.name ?? '休息日',
      muscleFocus: [],
      items: [],
      note: `已把${label}设为休息日`,
    };
  }

  const detected = detectMuscles(text);
  const intensity: 'down' | 'normal' | 'up' = /减量|轻松|恢复|降级|减负|低强度/.test(text)
    ? 'down'
    : /加强|加量|升级|提升|高强度|多练|冲一下/.test(text)
      ? 'up'
      : 'normal';
  const maxExercises = parseMaxExercises(text);

  // 追加动作：在现有计划基础上补充目标肌群的 1-2 个新动作
  if (day && day.items.length > 0 && detected.length > 0 && /加一|加个|再加|补充|添加|增加/.test(text)) {
    const existing = new Set(day.items.map((i) => i.exerciseId));
    const candidates = exercises
      .filter((e) => detected.includes(e.primaryMuscle) && !existing.has(e.id))
      .sort((a, b) => b.useCount - a.useCount);
    const slots = Math.max(0, 12 - day.items.length);
    const add = candidates.slice(0, Math.min(slots, 2));
    if (add.length === 0) {
      return {
        action: 'update',
        name: day.name,
        muscleFocus: day.muscleFocus,
        items: stripId(day.items),
        note: `没有可添加到「${day.name}」的匹配动作，计划保持不变`,
      };
    }
    const drafts: PlanItemDraft[] = add.map((e) => ({
      exerciseId: e.id,
      sets: 3,
      reps: e.mechanic === 'compound' ? 10 : 12,
      weightKg: e.lastWeightKg ?? 0,
      rir: 2,
      restSec: e.mechanic === 'compound' ? 90 : 75,
    }));
    const merged = [...stripId(day.items), ...drafts].slice(0, 12);
    return {
      action: 'update',
      name: day.name,
      muscleFocus: Array.from(new Set([...day.muscleFocus, ...detected])),
      items: merged,
      note: `已为「${day.name}」添加 ${add.map((e) => e.name).join('、')}`,
    };
  }

  // 仅调整强度：保留动作，按降级/升级档位修改组数与重量
  const wantsRegenerate = /重新|换|改成|生成|安排|制定|新建|替换|计划/.test(text);
  if (day && day.items.length > 0 && detected.length === 0 && intensity !== 'normal' && !wantsRegenerate) {
    const items = stripId(applyTier(day.items, exercises, intensity));
    return {
      action: 'update',
      name: day.name,
      muscleFocus: day.muscleFocus,
      items,
      note: `已按${intensity === 'down' ? '降级' : '升级'}强度调整「${day.name}」：${items.length} 个动作 · ${items.reduce((a, i) => a + i.sets, 0)} 组`,
    };
  }

  const muscles =
    detected.length > 0
      ? detected
      : day?.muscleFocus?.length
        ? day.muscleFocus
        : DEFAULT_SPLIT[weekday] ?? ['chest', 'back'];
  const items = buildPlanItems({ muscles, exercises, goal: profile.goal, maxExercises, intensity });
  const exists = !!day && day.items.length > 0;
  const name = exists && detected.length === 0 ? day!.name : planNameFromFocus(muscles);
  const totalSets = items.reduce((a, i) => a + i.sets, 0);
  return {
    action: exists ? 'update' : 'create',
    name,
    muscleFocus: muscles,
    items,
    note: `${exists ? '已更新' : '已生成'}${label}「${name}」：${items.length} 个动作 · ${totalSets} 组${
      intensity === 'down' ? '（降级强度）' : intensity === 'up' ? '（升级强度）' : ''
    }`,
  };
}

const SYSTEM_PROMPT = `你是力量训练计划助手。根据用户需求和可选动作库调整某一天的训练计划。
只输出 JSON，不要输出解释或 markdown。JSON 结构：
{"action":"create"|"update"|"rest","name":"计划名称","muscleFocus":["chest"],"items":[{"exerciseId":"动作id","sets":3,"reps":10,"weightKg":50,"rir":2,"restSec":90}],"note":"一句中文说明"}
规则：exerciseId 必须来自提供的动作库；items 不超过 12 个；用户要求休息时 action 用 rest；肌群枚举为 chest/back/shoulders/biceps/triceps/forearms/abs/glutes/quads/hamstrings/calves/cardio。`;

function clampNum(value: unknown, min: number, max: number, fallback: number) {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeAiResult(content: string, ctx: {
  weekday: number;
  day: PlanDay | null;
  exercises: Exercise[];
}): PlanResult {
  const cleaned = content.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI 返回内容不是 JSON');
  const raw = JSON.parse(cleaned.slice(start, end + 1));

  if (raw.action === 'rest') {
    return {
      action: 'rest',
      name: ctx.day?.name ?? '休息日',
      muscleFocus: [],
      items: [],
      note: typeof raw.note === 'string' && raw.note.trim() ? raw.note.trim() : `已把${weekdayLabel(ctx.weekday)}设为休息日`,
    };
  }

  const byId = new Map(ctx.exercises.map((e) => [e.id, e]));
  const seen = new Set<string>();
  const items: PlanItemDraft[] = [];
  if (Array.isArray(raw.items)) {
    for (const it of raw.items) {
      if (!it || typeof it.exerciseId !== 'string' || !byId.has(it.exerciseId) || seen.has(it.exerciseId)) continue;
      seen.add(it.exerciseId);
      const ex = byId.get(it.exerciseId)!;
      items.push({
        exerciseId: ex.id,
        sets: clampNum(it.sets, 1, 8, 3),
        reps: clampNum(it.reps, 1, 50, 10),
        weightKg: clampNum(it.weightKg, 0, 500, ex.lastWeightKg ?? 0),
        rir: clampNum(it.rir, 0, 5, 2),
        restSec: clampNum(it.restSec, 30, 300, 90),
      });
      if (items.length >= 12) break;
    }
  }
  if (items.length === 0) throw new Error('AI 未返回有效动作');

  const focusFromAi: Muscle[] = Array.isArray(raw.muscleFocus)
    ? raw.muscleFocus.filter((m: unknown): m is Muscle => typeof m === 'string' && m in MUSCLE_LABELS)
    : [];
  const muscleFocus = focusFromAi.length > 0
    ? focusFromAi
    : Array.from(new Set(items.map((i) => byId.get(i.exerciseId)!.primaryMuscle))).slice(0, 4);
  return {
    action: raw.action === 'update' && ctx.day ? 'update' : 'create',
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : planNameFromFocus(muscleFocus),
    muscleFocus,
    items,
    note: typeof raw.note === 'string' && raw.note.trim() ? raw.note.trim() : `已生成${weekdayLabel(ctx.weekday)}训练计划`,
  };
}

async function callOpenAi({
  prompt,
  weekday,
  day,
  exercises,
  profile,
  cfg,
  key,
}: {
  prompt: string;
  weekday: number;
  day: PlanDay | null;
  exercises: Exercise[];
  profile: Profile;
  cfg: AiConfig;
  key: string;
}): Promise<PlanResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs || 20000);
  try {
    const catalog = exercises
      .map((e) => `${e.id}|${e.name}|${e.primaryMuscle}|${e.mechanic}|${e.lastWeightKg ?? 0}`)
      .join('\n');
    const current = day
      ? JSON.stringify({
          name: day.name,
          muscleFocus: day.muscleFocus,
          items: stripId(day.items).map((i) => ({
            exerciseId: i.exerciseId,
            sets: i.sets,
            reps: i.reps,
            weightKg: i.weightKg,
          })),
        })
      : '无（休息日/未安排）';
    const userPrompt = [
      `用户需求：${prompt}`,
      `目标日期：${weekdayLabel(weekday)}`,
      `用户档案：${profile.sex === 'male' ? '男' : '女'}，${profile.heightCm}cm，${profile.weightKg}kg，训练 ${profile.years} 年，目标 ${profile.goal}`,
      `当前计划：${current}`,
      `可选动作（id|名称|主肌群|类型|上次重量）：\n${catalog}`,
    ].join('\n');

    const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const content: string = json?.choices?.[0]?.message?.content ?? '';
    return normalizeAiResult(content, { weekday, day, exercises });
  } finally {
    clearTimeout(timer);
  }
}

/** AI 修改/生成计划：已配置且启用 AI 时直连，否则回退本地规则引擎 */
export async function planWithAi(params: {
  prompt: string;
  weekday: number;
  day: PlanDay | null;
  exercises: Exercise[];
  profile: Profile;
  cfg?: AiConfig;
  aiEnabled: boolean;
}): Promise<PlanResult> {
  const { prompt, weekday, day, exercises, profile, cfg, aiEnabled } = params;
  const key = typeof localStorage !== 'undefined'
    ? localStorage.getItem(AI_KEY_STORAGE) ?? localStorage.getItem('cogym:aiKey') ?? ''
    : '';
  const canCallAi = aiEnabled && !!cfg?.baseUrl && !!cfg?.model && !!key;

  if (!canCallAi) {
    const result = planByRules({ prompt, weekday, day, exercises, profile });
    const reason = !aiEnabled || !cfg?.baseUrl || !cfg?.model
      ? 'AI 未配置，已使用本地规则引擎'
      : '未保存 API Key，已使用本地规则引擎';
    return { ...result, note: `${result.note}（${reason}）` };
  }

  try {
    return await callOpenAi({ prompt, weekday, day, exercises, profile, cfg: cfg!, key });
  } catch {
    const result = planByRules({ prompt, weekday, day, exercises, profile });
    return { ...result, note: `${result.note}（AI 调用失败，已回退本地规则引擎）` };
  }
}
