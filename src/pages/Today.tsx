import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  useStore,
  setTier,
  startSession,
  useTodayPlanDay,
  createPlanDay,
  addTempPlan,
  MAX_TEMP_PLANS,
  getData,
  syncExercisesToTagGroups,
} from "../lib/store";
import {
  applyTier,
  checkSetCaps,
  recoveryScore,
  PLAN_CAPACITY,
  MUSCLE_LABELS,
  TIER_LABELS,
  sameDay,
} from "../lib/domain";
import { pickExercisesFromGroups, planItemsForExercises } from "../lib/planner";
import type { Tier, Exercise, Muscle, PlanDay } from "../lib/types";
import { Ring, Sheet, useToast } from "../components/ui";
import ExerciseDetailSheet from "../components/ExerciseDetailSheet";
import {
  IconMoon,
  IconHeart,
  IconZap,
  IconSettings,
  IconScan,
  IconChevronRight,
  IconPlus,
} from "../components/Icon";
import ExerciseMedia from "../components/ExerciseMedia";

const QUICK_TEMPLATES: {
  key: string;
  label: string;
  name: string;
  muscles: Muscle[];
}[] = [
  {
    key: "push",
    label: "推 · 胸肩三头",
    name: "推日",
    muscles: ["chest", "shoulders", "triceps"],
  },
  {
    key: "pull",
    label: "拉 · 背二头",
    name: "拉日",
    muscles: ["back", "biceps"],
  },
  {
    key: "legs",
    label: "腿 · 腿臀",
    name: "腿日",
    muscles: ["quads", "hamstrings", "glutes"],
  },
  {
    key: "full",
    label: "全身",
    name: "全身日",
    muscles: ["chest", "back", "quads", "shoulders"],
  },
  {
    key: "core",
    label: "核心有氧",
    name: "核心日",
    muscles: ["abs", "cardio"],
  },
];

const TIER_COLORS: Record<Tier, string> = {
  down: "var(--cool)",
  normal: "var(--accent)",
  up: "var(--warn)",
};

const TIER_RATIONALE: Record<Tier, string> = {
  down: "状态分偏低：主动作各减 1 组，重量降至 87.5%，RIR 3，不力竭。",
  normal: "状态正常：按原计划执行，渐进超负荷（上次成功 +2.5% 或 +1 次）。",
  up: "状态很好：主动作各加 1 组 top set（105%），后接 back-off 组。",
};

export default function Today() {
  const nav = useNavigate();
  const toast = useToast();
  const day = useTodayPlanDay();
  const exercises = useStore((d) => d.exercises);
  const sleep = useStore((d) => d.sleepDaily);
  const aiEnabled = useStore((d) => d.aiEnabled);
  const aiConfigs = useStore((d) => d.aiConfigs);
  const sessions = useStore((d) => d.sessions);
  const planDays = useStore((d) => d.planDays);
  const tempPlanIds = useStore((d) => d.tempPlanIds ?? []);
  const exerciseGroups = useStore((d) => d.exerciseGroups);
  const profile = useStore((d) => d.profile);

  const [subjective, setSubjective] = useState(3);
  const [diffOpen, setDiffOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [detail, setDetail] = useState<Exercise | null>(null);

  // 当天已完成的训练次数 / 是否还有正在进行的训练
  const todayDoneCount = useMemo(() => {
    const now = new Date();
    return sessions.filter(
      (s) => !!s.endedAt && sameDay(new Date(s.startedAt), now),
    ).length;
  }, [sessions]);
  const ongoing = useMemo(
    () => [...sessions].reverse().find((s) => !s.endedAt),
    [sessions],
  );
  const tempDays = useMemo(
    () =>
      tempPlanIds
        .map((id) => planDays.find((p) => p.id === id))
        .filter((p): p is PlanDay => !!p),
    [tempPlanIds, planDays],
  );

  const { score, missing, suggestion } = useMemo(
    () => recoveryScore(sleep, subjective),
    [sleep, subjective],
  );
  const tier = day?.tier ?? "normal";

  // 展示用：普通档为基础，按当前档位实时转换（规则引擎，离线可用）
  const baseItems = day?.items ?? [];
  const displayItems = useMemo(
    () => applyTier(baseItems, exercises, tier),
    [baseItems, exercises, tier],
  );
  const warnings = useMemo(
    () => checkSetCaps(displayItems, exercises),
    [displayItems, exercises],
  );
  const byId = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises],
  );

  // 今天没有安排计划：展示休息日空状态，引导去训练页安排
  if (!day) {
    const dateText = new Date().toLocaleDateString("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "long",
    });
    return (
      <div className="page">
        <header className="page-header">
          <div>
            <div className="page-title">今日训练</div>
            <div className="page-sub">休息日 · {dateText}</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Link to="/gym" className="btn ghost sm" aria-label="识别器材">
              <IconScan size={17} />
            </Link>
            <Link to="/settings" className="btn ghost sm" aria-label="设置">
              <IconSettings size={17} />
            </Link>
          </div>
        </header>
        <div
          className="card"
          style={{ textAlign: "center", padding: "34px 20px" }}
        >
          <IconMoon
            size={30}
            style={{ color: "var(--text-3)", marginBottom: 10 }}
          />
          <div style={{ fontWeight: 600, fontSize: 16 }}>今天是休息日</div>
          <div
            style={{
              fontSize: 12.5,
              color: "var(--text-2)",
              marginTop: 6,
              lineHeight: 1.7,
            }}
          >
            好好恢复，肌肉在休息时生长。
            <br />
            也可以在训练页为今天安排一个训练计划。
          </div>
          <button
            className="btn block"
            style={{ marginTop: 20 }}
            onClick={() => nav("/workout")}
          >
            去安排训练计划
          </button>
          <Link
            to="/library"
            className="btn ghost block"
            style={{ marginTop: 10, textDecoration: "none" }}
          >
            浏览动作库
          </Link>
        </div>
      </div>
    );
  }

  const lastSleep = sleep[sleep.length - 1];
  const totalSets = displayItems.reduce((a, i) => a + i.sets, 0);
  const totalMin = Math.round(
    displayItems.reduce((a, i) => a + (i.sets * (i.restSec + 45)) / 60, 0),
  );

  const start = () => {
    if (!day || displayItems.length === 0 || todayDoneCount > 0) return;
    startSession(day.id, tier, score, displayItems);
    nav("/workout");
  };

  // 主观感受联动档位：5 分升级，3-4 分普通，1-2 分降级
  const pickSubjective = (n: number) => {
    setSubjective(n);
    const next: Tier = n >= 5 ? "up" : n <= 2 ? "down" : "normal";
    setTier(day.id, next);
  };

  const startTemp = (p: PlanDay) => {
    const items = applyTier(p.items, exercises, p.tier);
    if (items.length === 0) {
      toast("该临时计划还没有动作", "error");
      return;
    }
    setNewOpen(false);
    startSession(p.id, p.tier, score, items);
    nav("/workout");
  };

  const quickCreateAndStart = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    if (tempDays.length >= MAX_TEMP_PLANS) {
      toast(
        `最多创建 ${MAX_TEMP_PLANS} 个临时计划，请先选择一个已有计划`,
        "error",
      );
      return;
    }
    const picked = pickExercisesFromGroups(
      tpl.muscles,
      exerciseGroups,
      exercises,
      6,
    );
    if (picked.length === 0) {
      toast("没有找到匹配的动作", "error");
      return;
    }
    const items = planItemsForExercises(picked, profile.goal);
    const id = createPlanDay({
      name: tpl.name,
      muscleFocus: tpl.muscles,
      items,
    });
    addTempPlan(id);
    syncExercisesToTagGroups(items.map((i) => i.exerciseId));
    const saved = getData().planDays.find((p) => p.id === id);
    const seeded = applyTier(saved?.items ?? [], exercises, "normal");
    setNewOpen(false);
    startSession(id, "normal", score, seeded);
    toast(`已创建临时计划「${tpl.name}」并开始训练`, "ok");
    nav("/workout");
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">今日训练</div>
          <div className="page-sub">
            {day?.name ?? "未选择计划"} ·{" "}
            {new Date().toLocaleDateString("zh-CN", {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link to="/gym" className="btn ghost sm" aria-label="识别器材">
            <IconScan size={17} />
          </Link>
          <Link to="/settings" className="btn ghost sm" aria-label="设置">
            <IconSettings size={17} />
          </Link>
        </div>
      </header>

      {/* 状态分 */}
      <div
        className="card"
        style={{ display: "flex", alignItems: "center", gap: 18 }}
      >
        <Ring
          value={score / 100}
          color={
            score < 40
              ? "var(--cool)"
              : score > 75
                ? "var(--warn)"
                : "var(--accent)"
          }
        >
          <div className="big-num" style={{ fontSize: 24 }}>
            {score}
          </div>
        </Ring>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>恢复状态</div>
          <div
            style={{ fontSize: 12.5, color: "var(--text-2)", lineHeight: 1.7 }}
          >
            {missing.length > 0 && (
              <div className="chip warn" style={{ marginBottom: 6 }}>
                数据不全（缺 {missing.join(" / ")}）
              </div>
            )}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                <IconMoon size={14} />{" "}
                {lastSleep
                  ? `${Math.floor(lastSleep.sleepMin / 60)}h${lastSleep.sleepMin % 60}m`
                  : "--"}
              </span>
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                <IconHeart size={14} /> HRV {lastSleep?.hrvMs ?? "--"}ms
              </span>
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                <IconZap size={14} /> 静息 {lastSleep?.rhrBpm ?? "--"}bpm
              </span>
            </div>
          </div>
          <div
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>
              主观感受
            </span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => pickSubjective(n)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: "var(--mono)",
                  background:
                    subjective === n ? "var(--accent-dim)" : "var(--elevated)",
                  color: subjective === n ? "var(--accent)" : "var(--text-3)",
                  border: `1px solid ${subjective === n ? "var(--accent-line)" : "var(--line)"}`,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI / 规则模式提示 */}
      {!aiEnabled && (
        <div
          className="card"
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "11px 14px",
          }}
        >
          <span className="dot green" />
          <div style={{ flex: 1, fontSize: 12.5, color: "var(--text-2)" }}>
            规则模式 · 三档由本地规则引擎生成，离线可用
          </div>
          <Link
            to="/settings"
            style={{
              fontSize: 12,
              color: "var(--accent)",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            配置 AI
          </Link>
        </div>
      )}
      {aiEnabled && aiConfigs[0] && (
        <div
          className="card"
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "11px 14px",
          }}
        >
          <span className="dot green" />
          <div style={{ flex: 1, fontSize: 12.5, color: "var(--text-2)" }}>
            AI 模式 · {aiConfigs[0].name}（{aiConfigs[0].model}）
          </div>
        </div>
      )}

      {/* 三档切换 */}
      <div className="section-label">
        计划档位 · 建议「{TIER_LABELS[suggestion]}」
      </div>
      <div className="tier-switch">
        {(["down", "normal", "up"] as Tier[]).map((t) => (
          <button
            key={t}
            className={tier === t ? `on ${t}` : ""}
            onClick={() => {
              setTier(day.id, t);
            }}
          >
            {TIER_LABELS[t]}
          </button>
        ))}
      </div>
      <div
        className="card"
        style={{
          marginTop: 10,
          padding: "11px 14px",
          fontSize: 12.5,
          color: "var(--text-2)",
          display: "flex",
          gap: 10,
          cursor: "pointer",
        }}
        onClick={() => setDiffOpen(true)}
      >
        <span
          className="dot"
          style={{ background: TIER_COLORS[tier], marginTop: 5 }}
        />
        <div style={{ flex: 1 }}>
          <div
            style={{ color: "var(--text)", fontWeight: 600, marginBottom: 2 }}
          >
            {TIER_LABELS[tier]}档 · {totalSets} 组 · 约 {totalMin} 分钟
          </div>
          {TIER_RATIONALE[tier]}
        </div>
        <IconChevronRight size={16} />
      </div>

      {warnings.map((w) => (
        <div
          key={w}
          className="card"
          style={{
            marginTop: 8,
            padding: "10px 14px",
            borderColor: "rgba(233,141,134,.3)",
          }}
        >
          <span style={{ fontSize: 12.5, color: "var(--danger)" }}>{w}</span>
        </div>
      ))}

      {/* 动作列表 */}
      <div
        className="section-label"
        style={{ display: "flex", justifyContent: "space-between" }}
      >
        <span>今日动作</span>
        <span
          className="mono"
          style={{
            color:
              displayItems.length >= PLAN_CAPACITY
                ? "var(--danger)"
                : "var(--text-3)",
            fontSize: 11,
          }}
        >
          {displayItems.length} / {PLAN_CAPACITY}
        </span>
      </div>

      <div className="card" style={{ padding: "4px 16px" }}>
        {displayItems.length === 0 && (
          <div className="empty">今日还没有动作，去动作库挑几个吧</div>
        )}
        {displayItems.map((it, idx) => {
          const e = byId.get(it.exerciseId);
          if (!e) return null;
          const base = baseItems[idx];
          const changed =
            base && (base.sets !== it.sets || base.weightKg !== it.weightKg);
          return (
            <div
              key={it.id}
              className="row"
              style={{ cursor: "pointer" }}
              onClick={() => setDetail(e)}
            >
              <ExerciseMedia
                exerciseId={e.id}
                muscle={e.primaryMuscle}
                size={46}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{e.name}</div>
                <div
                  style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}
                >
                  <span className="mono">
                    {it.sets} × {it.reps}
                  </span>
                  {it.weightKg > 0 && (
                    <span className="mono"> · {it.weightKg}kg</span>
                  )}
                  <span> · RIR {it.rir}</span>
                  {changed && (
                    <span
                      style={{
                        color: TIER_COLORS[tier],
                        marginLeft: 6,
                        fontSize: 11,
                      }}
                    >
                      {tier === "down" ? "已减量" : "已加强"}
                    </span>
                  )}
                </div>
              </div>
              <div className="chip">{MUSCLE_LABELS[e.primaryMuscle]}</div>
            </div>
          );
        })}
      </div>

      {ongoing ? (
        <button
          className="btn block"
          style={{ marginTop: 18 }}
          onClick={() => nav("/workout")}
        >
          继续训练
        </button>
      ) : todayDoneCount > 0 ? (
        <button className="btn block" style={{ marginTop: 18 }} disabled>
          今日已完成训练 · 共 {todayDoneCount} 次
        </button>
      ) : (
        <button
          className="btn block"
          style={{ marginTop: 18 }}
          onClick={start}
          disabled={displayItems.length === 0}
        >
          开始训练 · {TIER_LABELS[tier]}档
        </button>
      )}
      {todayDoneCount > 0 && !ongoing && (
        <button
          className="btn block"
          style={{ marginTop: 10, backgroundColor: "var(--cool)" }}
          onClick={() => setNewOpen(true)}
        >
          <IconPlus size={16} />
          开始新训练
        </button>
      )}
      <Link
        to="/library"
        className="btn ghost block"
        style={{ marginTop: 10, textDecoration: "none" }}
      >
        从动作库添加
      </Link>

      {/* 开始新训练：从临时计划中选择，或快速创建 */}
      <Sheet
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="开始新训练"
        height="70dvh"
      >
        <div
          style={{
            fontSize: 12.5,
            color: "var(--text-2)",
            lineHeight: 1.7,
            marginBottom: 12,
          }}
        >
          今日已完成 {todayDoneCount}{" "}
          次训练。可以从临时计划里选择一个开始，也可以快速创建一个。
        </div>
        {tempDays.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tempDays.map((p) => {
              const items = applyTier(p.items, exercises, p.tier);
              const sets = items.reduce((a, i) => a + i.sets, 0);
              return (
                <div key={p.id} className="card" style={{ padding: 14 }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>
                        {p.name}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-2)",
                          marginTop: 4,
                        }}
                      >
                        {items.length} 个动作 · {sets} 组 ·{" "}
                        {TIER_LABELS[p.tier]}档
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          flexWrap: "wrap",
                          marginTop: 8,
                        }}
                      >
                        {p.muscleFocus.slice(0, 4).map((m) => (
                          <span
                            key={m}
                            className="chip accent"
                            style={{ fontSize: 10.5 }}
                          >
                            {MUSCLE_LABELS[m]}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      className="btn sm"
                      onClick={() => startTemp(p)}
                      disabled={items.length === 0}
                    >
                      开始
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="card"
            style={{ textAlign: "center", padding: "22px 16px" }}
          >
            <div style={{ fontWeight: 600, fontSize: 15 }}>还没有临时计划</div>
            <div
              style={{
                fontSize: 12.5,
                color: "var(--text-2)",
                marginTop: 6,
                lineHeight: 1.7,
              }}
            >
              在下方快速创建一个，或去训练页设计一份临时计划
            </div>
          </div>
        )}

        <div className="section-label">快速创建临时计划</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {QUICK_TEMPLATES.map((t) => (
            <button
              key={t.key}
              className="chip"
              style={{ padding: "8px 12px", fontSize: 12.5 }}
              onClick={() => quickCreateAndStart(t)}
            >
              <IconPlus size={13} />
              {t.label}
            </button>
          ))}
        </div>
        <button
          className="btn ghost block"
          style={{ marginTop: 14 }}
          onClick={() => {
            setNewOpen(false);
            nav("/workout", { state: { planTab: "temp" } });
          }}
        >
          去训练页设计临时计划
        </button>
      </Sheet>

      <Sheet
        open={diffOpen}
        onClose={() => setDiffOpen(false)}
        title="档位说明"
      >
        {(["down", "normal", "up"] as Tier[]).map((t) => (
          <div key={t} style={{ marginBottom: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <span className="dot" style={{ background: TIER_COLORS[t] }} />
              <span style={{ fontWeight: 700 }}>{TIER_LABELS[t]}</span>
              {t === suggestion && (
                <span className="chip accent">今日建议</span>
              )}
            </div>
            <div
              style={{ fontSize: 13, color: "var(--text-2)", paddingLeft: 16 }}
            >
              {TIER_RATIONALE[t]}
            </div>
          </div>
        ))}
        <div
          style={{
            fontSize: 12,
            color: "var(--text-3)",
            borderTop: "1px solid var(--line-soft)",
            paddingTop: 12,
          }}
        >
          规则兜底：AI
          不可用时三档由本地规则引擎生成，核心训练流程不受影响。连续 3
          天选择降级时，会建议安排减载周。
        </div>
      </Sheet>

      <ExerciseDetailSheet
        exercise={detail}
        onClose={() => setDetail(null)}
        planDayId={day.id}
      />
    </div>
  );
}
