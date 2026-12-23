import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  useStore,
  createPlanDay,
  updatePlanDay,
  assignWeekday,
  deletePlanForWeekday,
  addToPlan,
  removeFromPlan,
  syncExercisesToTagGroups,
  updatePlanItem,
  addTempPlan,
  deleteTempPlan,
  MAX_TEMP_PLANS,
} from "../lib/store";
import {
  MUSCLE_LABELS,
  PLAN_CAPACITY,
  TIER_LABELS,
  isoWeekday,
  weekdayLabel,
  weekDates,
  groupIdForMuscle,
} from "../lib/domain";
import {
  buildPlanItems,
  focusLabel,
  planWithAi,
  planNameFromFocus,
  pickExercisesFromGroups,
  planItemsForExercises,
  type PlanResult,
} from "../lib/planner";
import type { Exercise, Muscle, PlanDay, PlanItem } from "../lib/types";
import { Sheet, useToast } from "../components/ui";
import {
  IconCheck,
  IconMoon,
  IconPencil,
  IconPlus,
  IconTrash,
  IconX,
  IconZap,
} from "../components/Icon";
import ExerciseMedia from "../components/ExerciseMedia";
import ExerciseDetailSheet from "../components/ExerciseDetailSheet";
import Adjuster from "../components/SetAdjuster";
import { PlanList } from "../components/PlanList";

const TEMPLATES: {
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

const QUICK_PROMPTS = [
  "帮我生成一个 45 分钟训练计划",
  "减量调整，轻松一点",
  "加强训练强度",
  "设为休息日",
];

const ALL_MUSCLES = Object.keys(MUSCLE_LABELS) as Muscle[];

function sameMuscles(a: Muscle[], b: Muscle[]) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((m) => set.has(m));
}

function toggleMuscle(list: Muscle[], m: Muscle): Muscle[] {
  return list.includes(m) ? list.filter((x) => x !== m) : [...list, m];
}

export default function TrainingPlan() {
  const toast = useToast();
  const exercises = useStore((d) => d.exercises);
  const planDays = useStore((d) => d.planDays);
  const weeklyPlan = useStore((d) => d.weeklyPlan);
  const tempPlanIds = useStore((d) => d.tempPlanIds ?? []);
  const exerciseGroups = useStore((d) => d.exerciseGroups);
  const profile = useStore((d) => d.profile);
  const aiEnabled = useStore((d) => d.aiEnabled);
  const aiConfigs = useStore((d) => d.aiConfigs);
  const cfg = aiConfigs.find((c) => c.isDefault) ?? aiConfigs[0];

  const today = new Date();
  const todayWd = isoWeekday(today);
  const dates = useMemo(() => weekDates(new Date()), []);

  const location = useLocation();
  const [planTab, setPlanTab] = useState<"weekly" | "temp">(
    (location.state as { planTab?: string } | null)?.planTab === "temp"
      ? "temp"
      : "weekly",
  );
  const [selectedWd, setSelectedWd] = useState(todayWd);
  const [selectedTempId, setSelectedTempId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createFocus, setCreateFocus] = useState<Muscle[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editFocus, setEditFocus] = useState<Muscle[]>([]);
  const [restOpen, setRestOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerGroupId, setPickerGroupId] = useState("");
  const [adjustItemId, setAdjustItemId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Exercise | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  const byId = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises],
  );
  const isTemp = planTab === "temp";
  const tempDays = useMemo(
    () =>
      tempPlanIds
        .map((id) => planDays.find((p) => p.id === id))
        .filter((p): p is PlanDay => !!p),
    [tempPlanIds, planDays],
  );
  const selectedPlanId = weeklyPlan?.[String(selectedWd)] ?? null;
  const weeklyDay = planDays.find((p) => p.id === selectedPlanId) ?? null;
  const selectedTempDay =
    tempDays.find((p) => p.id === selectedTempId) ?? tempDays[0] ?? null;
  const selectedDay = isTemp ? selectedTempDay : weeklyDay;
  const selectedDate =
    dates.find((d) => d.weekday === selectedWd)?.date ?? today;

  const weekRange = `${dates[0].date.getMonth() + 1}月${dates[0].date.getDate()}日 – ${dates[6].date.getMonth() + 1}月${dates[6].date.getDate()}日`;
  const selectedDateText = `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`;

  const totalSets = selectedDay?.items.reduce((a, i) => a + i.sets, 0) ?? 0;
  const totalMin = Math.round(
    (selectedDay?.items ?? []).reduce(
      (a, i) => a + (i.sets * (i.restSec + 45)) / 60,
      0,
    ),
  );

  const pickerGroup =
    exerciseGroups.find((g) => g.id === pickerGroupId) ?? exerciseGroups[0];
  const pickerExercises = useMemo(() => {
    if (!pickerGroup) return [] as Exercise[];
    return pickerGroup.exerciseIds
      .map((id) => byId.get(id))
      .filter((e): e is Exercise => !!e);
  }, [pickerGroup, byId]);

  /* ---------- 创建 / 编辑 / 删除 ---------- */

  const tempFull = () => tempDays.length >= MAX_TEMP_PLANS;

  const openCreate = () => {
    if (isTemp && tempFull()) {
      toast(`最多创建 ${MAX_TEMP_PLANS} 个临时计划，请先删除不用的计划`, "error");
      return;
    }
    setCreateName("");
    setCreateFocus([]);
    setCreateOpen(true);
  };

  const submitCreate = () => {
    if (isTemp && tempFull()) {
      setCreateOpen(false);
      toast(`最多创建 ${MAX_TEMP_PLANS} 个临时计划，请先删除不用的计划`, "error");
      return;
    }
    if (createFocus.length === 0) {
      toast("请至少选择一个训练重点", "error");
      return;
    }
    const name = createName.trim() || planNameFromFocus(createFocus);
    // 默认取对应标签动作组里的前 6 个动作；组内不足时用同标签动作补齐
    const picked = pickExercisesFromGroups(
      createFocus,
      exerciseGroups,
      exercises,
      6,
    );
    const items =
      picked.length > 0
        ? planItemsForExercises(picked, profile.goal)
        : buildPlanItems({
            muscles: createFocus,
            exercises,
            goal: profile.goal,
            maxExercises: 5,
          });
    const id = createPlanDay({ name, muscleFocus: createFocus, items });
    syncExercisesToTagGroups(items.map((i) => i.exerciseId));
    setCreateOpen(false);
    if (isTemp) {
      addTempPlan(id);
      setSelectedTempId(id);
      toast(`已创建临时计划「${name}」并加入 ${items.length} 个动作`, "ok");
      return;
    }
    assignWeekday(selectedWd, id);
    toast(
      `已为${weekdayLabel(selectedWd)}创建「${name}」并加入 ${items.length} 个动作`,
      "ok",
    );
  };

  const openEdit = () => {
    if (!selectedDay) return;
    setEditName(selectedDay.name);
    setEditFocus(selectedDay.muscleFocus);
    setEditOpen(true);
  };

  const submitEdit = () => {
    if (!selectedDay) return;
    const name = editName.trim();
    if (!name) {
      toast("请填写计划名称", "error");
      return;
    }
    updatePlanDay(selectedDay.id, {
      name,
      muscleFocus: editFocus.length > 0 ? editFocus : selectedDay.muscleFocus,
    });
    setEditOpen(false);
    toast("计划已更新", "ok");
  };

  const confirmRest = () => {
    setRestOpen(false);
    setAiResult(null);
    if (isTemp) {
      if (!selectedDay) return;
      deleteTempPlan(selectedDay.id);
      setSelectedTempId(null);
      setAdjustItemId(null);
      toast(`已删除临时计划「${selectedDay.name}」`, "ok");
      return;
    }
    deletePlanForWeekday(selectedWd);
    toast(`已把${weekdayLabel(selectedWd)}设为休息日`, "ok");
  };

  /* ---------- 动作增删 ---------- */

  const openPicker = () => {
    if (!selectedDay) return;
    const focus = selectedDay.muscleFocus[0];
    const preferred = focus
      ? exerciseGroups.find((g) => g.id === groupIdForMuscle(focus))
      : undefined;
    setPickerGroupId(preferred?.id ?? exerciseGroups[0]?.id ?? "");
    setPickerOpen(true);
  };

  const addExercise = (e: Exercise) => {
    if (!selectedDay) return;
    const err = addToPlan(selectedDay.id, e.id);
    if (err) toast(err, "error");
    else toast(`已加入 ${e.name} → ${selectedDay.name}`, "ok");
  };

  /* ---------- 逐组调节 ---------- */

  const setRowsFor = (it: PlanItem) =>
    Array.from({ length: it.sets }, (_, i) => ({
      weightKg: it.setOverrides?.[i]?.weightKg ?? it.weightKg,
      reps: it.setOverrides?.[i]?.reps ?? it.reps,
    }));

  const saveItemSets = (
    it: PlanItem,
    next: { weightKg: number; reps: number }[],
  ) => {
    if (!selectedDay) return;
    updatePlanItem(selectedDay.id, it.id, {
      sets: next.length,
      weightKg: next[0]?.weightKg ?? it.weightKg,
      reps: next[0]?.reps ?? it.reps,
      setOverrides: next,
    });
  };

  /* ---------- AI 助手 ---------- */

  const applyResult = (res: PlanResult) => {
    if (res.action === "rest") {
      if (isTemp) {
        if (selectedDay) {
          updatePlanDay(selectedDay.id, { items: [], muscleFocus: [] });
        }
        toast(selectedDay ? res.note : "临时计划已空", "ok");
        return;
      }
      deletePlanForWeekday(selectedWd);
      toast(res.note, "ok");
      return;
    }
    if (selectedDay && res.action === "update") {
      updatePlanDay(selectedDay.id, {
        name: res.name,
        muscleFocus: res.muscleFocus,
        items: res.items,
      });
    } else {
      if (isTemp && tempFull()) {
        toast(`最多创建 ${MAX_TEMP_PLANS} 个临时计划，请先删除不用的计划`, "error");
        return;
      }
      const id = createPlanDay({
        name: res.name,
        muscleFocus: res.muscleFocus,
        items: res.items,
      });
      if (isTemp) {
        addTempPlan(id);
        setSelectedTempId(id);
      } else {
        assignWeekday(selectedWd, id);
      }
    }
    syncExercisesToTagGroups(res.items.map((i) => i.exerciseId));
    toast(res.note, "ok");
  };

  const runAi = async (override?: string) => {
    const prompt = (override ?? aiPrompt).trim();
    if (!prompt) {
      toast("请描述你想怎么调整计划", "error");
      return;
    }
    setAiBusy(true);
    setAiResult(null);
    try {
      const res = await planWithAi({
        prompt,
        weekday: isTemp ? todayWd : selectedWd,
        day: selectedDay,
        exercises,
        profile,
        cfg,
        aiEnabled,
      });
      applyResult(res);
      setAiResult(res.note);
      setAiPrompt("");
    } catch {
      toast("计划生成失败，请重试", "error");
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">训练计划</div>
          <div className="page-sub">
            {isTemp
              ? "临时计划 · 按需安排一次训练"
              : `本周 ${weekRange} · 选择日期安排训练`}
          </div>
        </div>
        {!isTemp && selectedWd !== todayWd && (
          <button
            className="btn ghost sm"
            onClick={() => setSelectedWd(todayWd)}
          >
            回到今天
          </button>
        )}
      </header>

      {/* 周期 / 临时 切换 */}
      <div className="seg-tabs">
        <button
          className={`seg-tab${!isTemp ? " on" : ""}`}
          onClick={() => setPlanTab("weekly")}
        >
          周期计划
        </button>
        <button
          className={`seg-tab${isTemp ? " on" : ""}`}
          onClick={() => setPlanTab("temp")}
        >
          临时计划
        </button>
      </div>
      <PlanList
        isTemp={isTemp}
        week={{
          dates,
          today,
          selectedWd,
          setSelectedWd,
        }}
        temp={{
          tempDays,
          setSelectedTempId,
          setAdjustItemId,
          selectedId: selectedDay?.id ?? null,
        }}
        openCreate={openCreate}
      />

      <div className="section-label" style={{ marginTop: 20 }}>
        {isTemp ? (
          <span>
            {selectedDay ? `临时计划 · ${selectedDay.name}` : "临时计划"}
          </span>
        ) : (
          <>
            <span>
              {weekdayLabel(selectedWd)} · {selectedDateText}
            </span>
            {selectedWd === todayWd && (
              <span
                className="chip accent"
                style={{ marginLeft: 8, fontSize: 10.5 }}
              >
                今天
              </span>
            )}
          </>
        )}
      </div>

      {selectedDay ? (
        <>
          <div className="card">
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: 17 }}>
                    {selectedDay.name}
                  </span>
                  <span className="chip">
                    {TIER_LABELS[selectedDay.tier]}档
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    flexWrap: "wrap",
                    marginTop: 8,
                  }}
                >
                  {selectedDay.muscleFocus.length > 0 ? (
                    selectedDay.muscleFocus.map((m) => (
                      <span
                        key={m}
                        className="chip accent"
                        style={{ fontSize: 10.5 }}
                      >
                        {MUSCLE_LABELS[m]}
                      </span>
                    ))
                  ) : (
                    <span className="chip" style={{ fontSize: 10.5 }}>
                      未设置重点
                    </span>
                  )}
                </div>
                <div
                  style={{ fontSize: 12, color: "var(--text-3)", marginTop: 8 }}
                >
                  {selectedDay.items.length} / {PLAN_CAPACITY} 个动作 ·{" "}
                  {totalSets} 组 · 约 {totalMin} 分钟
                </div>
              </div>
              <button className="btn ghost sm" onClick={openEdit}>
                编辑
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button
                className="btn ghost-accent sm"
                style={{ flex: 1 }}
                onClick={openPicker}
                disabled={selectedDay.items.length >= PLAN_CAPACITY}
              >
                <IconPlus size={14} />
                加入新动作
              </button>
              {isTemp ? (
                <button
                  className="btn danger sm"
                  onClick={() => setRestOpen(true)}
                >
                  <IconTrash size={14} />
                  删除计划
                </button>
              ) : (
                <button
                  className="btn ghost sm"
                  onClick={() => setRestOpen(true)}
                >
                  <IconMoon size={14} />
                  设为休息日
                </button>
              )}
            </div>
          </div>

          <div
            className="section-label"
            style={{ display: "flex", justifyContent: "space-between" }}
          >
            <span>{isTemp ? "计划动作" : "当日动作"}</span>
            <span
              className="mono"
              style={{
                fontSize: 11,
                color:
                  selectedDay.items.length >= PLAN_CAPACITY
                    ? "var(--warn)"
                    : "var(--text-3)",
              }}
            >
              {selectedDay.items.length} / {PLAN_CAPACITY}
            </span>
          </div>
          <div className="card" style={{ padding: "4px 14px" }}>
            {selectedDay.items.length === 0 && (
              <div className="empty" style={{ padding: "24px 0" }}>
                还没有动作，点「加入新动作」或让 AI 帮你安排
              </div>
            )}
            {selectedDay.items.map((it) => {
              const e = byId.get(it.exerciseId);
              if (!e) return null;
              const open = adjustItemId === it.id;
              const rows = open ? setRowsFor(it) : [];
              return (
                <div key={it.id} className="row2">
                  <div
                    className="row"
                    style={{ cursor: "pointer", padding: "10px 0" }}
                    onClick={() => setDetail(e)}
                  >
                    <ExerciseMedia
                      exerciseId={e.id}
                      muscle={e.primaryMuscle}
                      size={44}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {e.name}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-2)",
                          marginTop: 2,
                        }}
                      >
                        <span className="mono">
                          {it.sets} × {it.reps}
                        </span>
                        {it.weightKg > 0 && (
                          <span className="mono"> · {it.weightKg}kg</span>
                        )}
                        <span> · RIR {it.rir}</span>
                      </div>
                    </div>
                    <button
                      className="btn ghost sm"
                      style={{ padding: "6px 8px" }}
                      aria-label="调整组数与重量"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setAdjustItemId(open ? null : it.id);
                      }}
                    >
                      <IconPencil size={14} />
                    </button>
                    <button
                      className="btn ghost sm"
                      style={{ padding: "6px 8px" }}
                      aria-label="移除动作"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        removeFromPlan(selectedDay.id, it.id);
                        setAdjustItemId((id) => (id === it.id ? null : id));
                        toast("已移除动作", "ok");
                      }}
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                  {open && (
                    <div style={{ padding: "12px 0" }}>
                      <div
                        className="card"
                        style={{ padding: "4px 10px", background: "var(--bg)" }}
                      >
                        {rows.map((row, idx) => (
                          <div key={idx} className="row-space_between">
                            <div
                              className="row"
                              style={{ padding: "6px 0", border: "none" }}
                            >
                              <div
                                className="mono"
                                style={{
                                  width: 20,
                                  color: "var(--text-3)",
                                  fontSize: 12,
                                }}
                              >
                                {idx + 1}
                              </div>
                              <Adjuster
                                value={row.weightKg}
                                stepVal={2.5}
                                unit="kg"
                                width={100}
                                onChange={(v) =>
                                  saveItemSets(
                                    it,
                                    rows.map((r, i) =>
                                      i === idx ? { ...r, weightKg: v } : r,
                                    ),
                                  )
                                }
                              />
                              <span
                                style={{
                                  color: "var(--text-3)",
                                  fontSize: 12,
                                  flexShrink: 0,
                                }}
                              >
                                ×
                              </span>
                              <Adjuster
                                value={row.reps}
                                stepVal={1}
                                unit="次"
                                width={88}
                                onChange={(v) =>
                                  saveItemSets(
                                    it,
                                    rows.map((r, i) =>
                                      i === idx ? { ...r, reps: v } : r,
                                    ),
                                  )
                                }
                              />
                            </div>
                            <button
                              className="btn danger sm"
                              style={{ padding: "6px 8px" }}
                              aria-label="移除组"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                if (rows.length <= 1) {
                                  toast("至少保留 1 组", "error");
                                  return;
                                }
                                saveItemSets(
                                  it,
                                  rows.filter((_, i) => i !== idx),
                                );
                                toast("已移除当前组", "ok");
                              }}
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        className="btn ghost-accent sm block"
                        style={{ marginTop: 8 }}
                        onClick={() =>
                          saveItemSets(it, [
                            ...rows,
                            {
                              ...(rows[rows.length - 1] ?? {
                                weightKg: it.weightKg,
                                reps: it.reps,
                              }),
                            },
                          ])
                        }
                      >
                        <IconPlus size={14} />
                        加一组
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : isTemp ? (
        <div
          className="card"
          style={{ textAlign: "center", padding: "26px 18px" }}
        >
          <IconPlus
            size={28}
            style={{ color: "var(--text-3)", marginBottom: 8 }}
          />
          <div style={{ fontWeight: 600, fontSize: 15 }}>还没有临时计划</div>
          <div
            style={{
              fontSize: 12.5,
              color: "var(--text-2)",
              marginTop: 6,
              lineHeight: 1.7,
            }}
          >
            点击上方的 + 创建一个临时计划，随时取用
          </div>
        </div>
      ) : (
        <div
          className="card"
          style={{ textAlign: "center", padding: "26px 18px" }}
        >
          <IconMoon
            size={28}
            style={{ color: "var(--text-3)", marginBottom: 8 }}
          />
          <div style={{ fontWeight: 600, fontSize: 15 }}>
            休息日 · 还没有安排训练
          </div>
          <div
            style={{
              fontSize: 12.5,
              color: "var(--text-2)",
              marginTop: 6,
              lineHeight: 1.7,
            }}
          >
            选择模板或训练重点，为{weekdayLabel(selectedWd)}创建一份具体计划
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button className="btn" style={{ flex: 1 }} onClick={openCreate}>
              <IconPlus size={15} />
              创建训练计划
            </button>
            <button
              className="btn ghost-accent"
              style={{ flex: 1 }}
              onClick={() => runAi("帮我生成一个 45 分钟训练计划")}
              disabled={aiBusy}
            >
              <IconZap size={15} />
              {aiBusy ? "生成中…" : "AI 帮我安排"}
            </button>
          </div>
        </div>
      )}

      {/* AI 计划助手 */}
      <div className="section-label">AI 计划助手</div>
      <div className="card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <IconZap size={16} style={{ color: "var(--accent)" }} />
          <div style={{ flex: 1, fontSize: 12, color: "var(--text-2)" }}>
            {aiEnabled
              ? `AI 模式 · ${cfg?.model || cfg?.name || "未配置模型"}`
              : "规则模式 · 本地智能引擎"}
          </div>
          {!aiEnabled && (
            <Link
              to="/settings"
              style={{
                fontSize: 12,
                color: "var(--accent)",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              配置
            </Link>
          )}
        </div>
        <div
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            marginBottom: 10,
          }}
        >
          {(isTemp
            ? QUICK_PROMPTS.filter((p) => p !== "设为休息日")
            : QUICK_PROMPTS
          ).map((p) => (
            <button
              key={p}
              className="chip"
              style={{ padding: "6px 10px", fontSize: 11.5 }}
              disabled={aiBusy}
              onClick={() => runAi(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <textarea
          rows={2}
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder={
            isTemp
              ? "描述你想如何调整临时计划，如：改成 40 分钟胸肩计划"
              : `描述你想如何修改${weekdayLabel(selectedWd)}的计划，如：改成 40 分钟胸肩计划`
          }
          style={{ resize: "none", marginBottom: 10 }}
        />
        <button
          className="btn ghost-accent block"
          onClick={() => runAi()}
          disabled={aiBusy}
        >
          <IconZap size={15} />
          {aiBusy
            ? "思考中…"
            : selectedDay
              ? "让 AI 修改计划"
              : isTemp
                ? "让 AI 生成临时计划"
                : "让 AI 生成计划"}
        </button>
        {aiResult && (
          <div
            style={{
              fontSize: 12,
              color: "var(--text-2)",
              marginTop: 10,
              lineHeight: 1.6,
            }}
          >
            {aiResult}
          </div>
        )}
      </div>

      {/* 创建计划弹窗 */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={
          isTemp ? "创建临时计划" : `为${weekdayLabel(selectedWd)}创建计划`
        }
        height="74dvh"
      >
        <div className="section-label" style={{ marginTop: 4 }}>
          从模板开始
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TEMPLATES.map((t) => (
            <button
              key={t.key}
              className={`chip ${createName === t.name && sameMuscles(createFocus, t.muscles) ? "accent" : ""}`}
              style={{ padding: "8px 12px", fontSize: 12.5 }}
              onClick={() => {
                setCreateName(t.name);
                setCreateFocus(t.muscles);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="section-label">训练重点</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {ALL_MUSCLES.map((m) => (
            <button
              key={m}
              className={`chip ${createFocus.includes(m) ? "accent" : ""}`}
              style={{ padding: "6px 11px", fontSize: 12 }}
              onClick={() => setCreateFocus(toggleMuscle(createFocus, m))}
            >
              {MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <label>计划名称</label>
          <input
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            placeholder={
              createFocus.length
                ? planNameFromFocus(createFocus)
                : "如：推日 / 胸肩日"
            }
          />
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--text-3)",
            lineHeight: 1.6,
            marginBottom: 16,
          }}
        >
          创建时会按训练重点，从对应动作组取前 6 个动作
          {createFocus.length ? `（${focusLabel(createFocus)}）` : ""}
          ，之后可点「加入新动作」继续添加。
        </div>
        <button className="btn block" onClick={submitCreate}>
          {isTemp ? "创建临时计划" : "创建计划"}
        </button>
      </Sheet>

      {/* 编辑计划弹窗 */}
      <Sheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="编辑计划"
        height="70dvh"
      >
        <div className="field">
          <label>计划名称</label>
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="计划名称"
          />
        </div>
        <div className="section-label">训练重点</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {ALL_MUSCLES.map((m) => (
            <button
              key={m}
              className={`chip ${editFocus.includes(m) ? "accent" : ""}`}
              style={{ padding: "6px 11px", fontSize: 12 }}
              onClick={() => setEditFocus(toggleMuscle(editFocus, m))}
            >
              {MUSCLE_LABELS[m]}
            </button>
          ))}
        </div>
        <button
          className="btn block"
          style={{ marginTop: 20 }}
          onClick={submitEdit}
        >
          保存
        </button>
      </Sheet>

      {/* 设为休息日 / 删除临时计划 确认 */}
      <Sheet
        open={restOpen}
        onClose={() => setRestOpen(false)}
        title={isTemp ? "删除临时计划" : "设为休息日"}
        height="36dvh"
      >
        <div
          style={{
            fontSize: 13.5,
            color: "var(--text-2)",
            lineHeight: 1.8,
            marginBottom: 18,
          }}
        >
          {isTemp ? (
            <>将删除临时计划「{selectedDay?.name}」，此操作不可恢复。</>
          ) : (
            <>
              将删除{weekdayLabel(selectedWd)}的「{selectedDay?.name}
              」计划并设为休息日，此操作不可恢复。
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="btn ghost"
            style={{ flex: 1 }}
            onClick={() => setRestOpen(false)}
          >
            <IconX size={15} />
            取消
          </button>
          <button
            className="btn danger"
            style={{ flex: 1 }}
            onClick={confirmRest}
          >
            {isTemp ? <IconTrash size={15} /> : <IconMoon size={15} />}
            {isTemp ? "确认删除" : "确认设为休息日"}
          </button>
        </div>
      </Sheet>

      {/* 加入新动作：70dvh 动作组弹窗，左侧竖向 tabs */}
      <Sheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={`加入新动作${selectedDay ? ` · ${selectedDay.name}` : ""}`}
        height="70dvh"
        bodyClassName="no-scroll"
      >
        <div className="group-picker">
          <div className="group-picker-tabs">
            {exerciseGroups.map((g) => (
              <button
                key={g.id}
                className={`group-picker-tab${pickerGroup?.id === g.id ? " on" : ""}`}
                onClick={() => setPickerGroupId(g.id)}
              >
                <span className="name">{g.name}</span>
                <span className="count mono">{g.exerciseIds.length}</span>
              </button>
            ))}
          </div>
          <div className="group-picker-list">
            {pickerGroup && (
              <div className="group-picker-head">
                <span>
                  {pickerGroup.name}动作组
                  {pickerGroup.isDefault ? "" : " · 自定义"}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: "var(--text-3)",
                  }}
                >
                  {pickerExercises.length} 个动作
                </span>
              </div>
            )}
            {pickerExercises.length === 0 && (
              <div className="empty" style={{ padding: "24px 8px" }}>
                该动作组还没有动作
                <div style={{ marginTop: 8 }}>
                  <Link
                    to="/library"
                    onClick={() => setPickerOpen(false)}
                    style={{ color: "var(--accent)", fontWeight: 600 }}
                  >
                    去动作库添加
                  </Link>
                </div>
              </div>
            )}
            {pickerExercises.map((e) => {
              const added =
                selectedDay?.items.some((i) => i.exerciseId === e.id) ?? false;
              return (
                <div key={e.id} className="group-picker-item">
                  <ExerciseMedia
                    exerciseId={e.id}
                    muscle={e.primaryMuscle}
                    size={44}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {e.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "var(--text-3)",
                        marginTop: 2,
                      }}
                    >
                      {e.nameEn} · {MUSCLE_LABELS[e.primaryMuscle]} ·{" "}
                      {e.mechanic === "compound" ? "复合" : "孤立"}
                    </div>
                  </div>
                  {added ? (
                    <span className="chip accent" style={{ fontSize: 10.5 }}>
                      <IconCheck size={11} />
                      已加入
                    </span>
                  ) : (
                    <button
                      className="btn ghost-accent sm"
                      style={{ padding: "6px 12px" }}
                      onClick={() => addExercise(e)}
                      disabled={
                        (selectedDay?.items.length ?? 0) >= PLAN_CAPACITY
                      }
                    >
                      加入
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Sheet>

      <ExerciseDetailSheet
        exercise={detail}
        onClose={() => setDetail(null)}
        planDayId={selectedDay?.id}
      />
    </div>
  );
}
