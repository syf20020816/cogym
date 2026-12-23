import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  useStore,
  addExerciseToAutoGroup,
  addExerciseToGroup,
  removeExerciseFromGroup,
  createExerciseGroup,
  deleteExerciseGroup,
} from "../lib/store";
import {
  MUSCLE_LABELS,
  COMBO_VIEWS,
  groupIdForMuscle,
  CUSTOM_GROUP_LIMIT,
  DEFAULT_EXERCISE_GROUPS,
} from "../lib/domain";
import type { Exercise, Muscle } from "../lib/types";
import { Sheet, useToast } from "../components/ui";
import {
  IconCheck,
  IconScan,
  IconPlus,
  IconTrash,
  IconX,
} from "../components/Icon";
import ExerciseMedia from "../components/ExerciseMedia";
import ExerciseDetailSheet from "../components/ExerciseDetailSheet";

type Filter = Muscle | "all" | "arms" | "legs" | "custom";

/** 横向滚动标签行：支持触摸滑动、鼠标拖拽和滚轮横向滚动 */
function ChipRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; scrollLeft: number } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const next = Math.max(0, Math.min(max, el.scrollLeft + e.deltaY));
      if (next === el.scrollLeft) return;
      el.scrollLeft = next;
      e.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      startX: e.clientX,
      scrollLeft: ref.current?.scrollLeft ?? 0,
    };
    suppressClick.current = false;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !ref.current) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 4) {
      suppressClick.current = true;
      ref.current.scrollLeft = d.scrollLeft - dx;
    }
  };

  const endDrag = () => {
    drag.current = null;
    if (suppressClick.current) {
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 50);
    }
  };

  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClick.current = false;
  };

  return (
    <div
      ref={ref}
      className="chip-scroll"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  );
}

export default function Library() {
  const toast = useToast();
  const exercises = useStore((d) => d.exercises);
  const equipment = useStore((d) => d.equipment);
  const exerciseGroups = useStore((d) => d.exerciseGroups);

  const [tab, setTab] = useState<"all" | "mine">("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Exercise | null>(null);

  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    DEFAULT_EXERCISE_GROUPS[0].id,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState("");

  const eqById = useMemo(
    () => new Map(equipment.map((e) => [e.id, e])),
    [equipment],
  );
  const exById = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises],
  );

  const filtered = useMemo(() => {
    let list = [...exercises].sort((a, b) => b.useCount - a.useCount);
    if (filter === "custom") list = list.filter((e) => e.source !== "preset");
    else if (filter === "arms")
      list = list.filter((e) =>
        COMBO_VIEWS[0].muscles.includes(e.primaryMuscle),
      );
    else if (filter === "legs")
      list = list.filter((e) =>
        COMBO_VIEWS[1].muscles.includes(e.primaryMuscle),
      );
    else if (filter !== "all")
      list = list.filter((e) => e.primaryMuscle === filter);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((e) => {
        const eqName = e.equipmentId
          ? (eqById.get(e.equipmentId)?.name ?? "")
          : "";
        return [e.name, e.nameEn, eqName].some((s) =>
          s.toLowerCase().includes(q),
        );
      });
    }
    return list;
  }, [exercises, filter, query, eqById]);

  const groupOfExercise = (ex: Exercise) =>
    exerciseGroups.find((g) => g.id === groupIdForMuscle(ex.primaryMuscle));

  const inMyGroup = (ex: Exercise) =>
    groupOfExercise(ex)?.exerciseIds.includes(ex.id) ?? false;

  const addToMyGroup = (ex: Exercise) => {
    const group = groupOfExercise(ex);
    const err = addExerciseToAutoGroup(ex.id);
    if (err) toast(err, "error");
    else toast(`已加入「${group?.name ?? ""}」动作组`, "ok");
  };

  const customGroups = exerciseGroups.filter((g) => !g.isDefault);
  const selectedGroup =
    exerciseGroups.find((g) => g.id === selectedGroupId) ?? exerciseGroups[0];

  const groupItems = useMemo(() => {
    if (!selectedGroup) return [] as Exercise[];
    return selectedGroup.exerciseIds
      .map((id) => exById.get(id))
      .filter((e): e is Exercise => !!e);
  }, [selectedGroup, exById]);

  const addableExercises = useMemo(() => {
    if (!selectedGroup) return [] as Exercise[];
    const q = addQuery.trim().toLowerCase();
    return [...exercises]
      .filter((e) => !selectedGroup.exerciseIds.includes(e.id))
      .filter((e) => {
        if (!q) return true;
        const eqName = e.equipmentId
          ? (eqById.get(e.equipmentId)?.name ?? "")
          : "";
        return [e.name, e.nameEn, eqName].some((s) =>
          s.toLowerCase().includes(q),
        );
      })
      .sort((a, b) => b.useCount - a.useCount);
  }, [exercises, selectedGroup, addQuery, eqById]);

  const submitCreateGroup = () => {
    const res = createExerciseGroup(groupName);
    if (res.error) {
      toast(res.error, "error");
      return;
    }
    toast(`已创建动作组「${groupName.trim()}」`, "ok");
    setCreateOpen(false);
    setGroupName("");
    if (res.id) {
      setSelectedGroupId(res.id);
      setTab("mine");
    }
  };

  const removeGroup = () => {
    if (!selectedGroup) return;
    const err = deleteExerciseGroup(selectedGroup.id);
    if (err) {
      toast(err, "error");
      return;
    }
    toast(`已删除动作组「${selectedGroup.name}」`, "ok");
    setSelectedGroupId(DEFAULT_EXERCISE_GROUPS[0].id);
  };

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "全部" },
    ...COMBO_VIEWS.map((v) => ({ key: v.key as Filter, label: v.label })),
    ...(Object.keys(MUSCLE_LABELS) as Muscle[]).map((m) => ({
      key: m as Filter,
      label: MUSCLE_LABELS[m],
    })),
    { key: "custom", label: "我的自定义" },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">动作库</div>
          <div className="page-sub">
            {exercises.length} 个动作 · {exerciseGroups.length} 个动作组
          </div>
        </div>
        <Link to="/gym" className="btn ghost-accent sm">
          <IconScan size={15} />
          识别器材
        </Link>
      </header>

      <div className="seg-tabs">
        <button
          className={`seg-tab ${tab === "all" ? "on" : ""}`}
          onClick={() => setTab("all")}
        >
          所有<span className="mono">{exercises.length}</span>
        </button>
        <button
          className={`seg-tab ${tab === "mine" ? "on" : ""}`}
          onClick={() => setTab("mine")}
        >
          我的<span className="mono">{exerciseGroups.length}</span>
        </button>
      </div>

      {tab === "all" && (
        <>
          <input
            placeholder="搜索动作 / 英文名 / 器材"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ marginBottom: 12 }}
          />

          <ChipRow>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`chip ${filter === f.key ? "accent" : ""}`}
                style={{ padding: "6px 12px", fontSize: 12 }}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </ChipRow>

          <div style={{ marginTop: 8 }}>
            {filtered.length === 0 && (
              <div className="empty">没有匹配的动作</div>
            )}
            {filtered.map((e) => {
              const group = groupOfExercise(e);
              const added = inMyGroup(e);
              return (
                <div
                  key={e.id}
                  className="card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    cursor: "pointer",
                  }}
                  onClick={() => setDetail(e)}
                >
                  <ExerciseMedia
                    exerciseId={e.id}
                    muscle={e.primaryMuscle}
                    size={52}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                      {e.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "var(--text-3)",
                        marginTop: 2,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {e.nameEn} ·{" "}
                      {e.equipmentId
                        ? eqById.get(e.equipmentId)?.name
                        : "自重/自由"}
                      {e.lastWeightKg
                        ? ` · 上次 ${e.lastWeightKg}kg×${e.lastReps}`
                        : ""}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 6,
                    }}
                  >
                    <span className="chip">
                      {MUSCLE_LABELS[e.primaryMuscle]}
                    </span>
                    {added ? (
                      <button
                        className="chip accent"
                        style={{ fontSize: 10.5 }}
                        title={`查看「${group?.name ?? ""}」动作组`}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          if (group) setSelectedGroupId(group.id);
                          setTab("mine");
                        }}
                      >
                        <IconCheck size={11} />
                        已加入
                      </button>
                    ) : (
                      <button
                        className="btn ghost-accent sm"
                        style={{ padding: "5px 10px", fontSize: 11.5 }}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          addToMyGroup(e);
                        }}
                      >
                        加入
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "mine" && (
        <>
          <div className="group-toolbar">
            <div className="section-label" style={{ margin: 0 }}>
              我的动作组{" "}
              <span
                className="mono"
                style={{ color: "var(--text-3)", fontWeight: 500 }}
              >
                自定义 {customGroups.length}/{CUSTOM_GROUP_LIMIT}
              </span>
            </div>
            <button
              className="btn ghost-accent sm"
              onClick={() => {
                setGroupName("");
                setCreateOpen(true);
              }}
            >
              <IconPlus size={14} />
              新建动作组
            </button>
          </div>

          <ChipRow>
            {exerciseGroups.map((g) => (
              <button
                key={g.id}
                className={`chip ${selectedGroup?.id === g.id ? "accent" : ""}`}
                style={{ padding: "6px 12px", fontSize: 12 }}
                onClick={() => setSelectedGroupId(g.id)}
              >
                {g.name}
                <span className="mono" style={{ fontSize: 10.5, opacity: 0.7 }}>
                  {g.exerciseIds.length}
                </span>
              </button>
            ))}
          </ChipRow>

          {selectedGroup && (
            <div className="card group-panel" style={{ marginTop: 8 }}>
              <div className="group-panel-head">
                <div style={{ minWidth: 0 }}>
                  <div className="group-panel-title">
                    {selectedGroup.name}
                    <span
                      className="chip"
                      style={{ fontSize: 10, marginLeft: 6 }}
                    >
                      {selectedGroup.isDefault ? "默认" : "自定义"}
                    </span>
                  </div>
                  <div className="group-panel-sub">
                    {selectedGroup.muscles.length > 0
                      ? `${selectedGroup.muscles.map((m) => MUSCLE_LABELS[m]).join(" / ")}标签`
                      : "自定义分组"}{" "}
                    · {selectedGroup.exerciseIds.length} 个动作
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button
                    className="btn ghost-accent sm"
                    onClick={() => {
                      setAddQuery("");
                      setAddOpen(true);
                    }}
                  >
                    <IconPlus size={14} />
                    添加动作
                  </button>
                  {!selectedGroup.isDefault && (
                    <button
                      className="btn ghost sm"
                      style={{ padding: "8px 10px" }}
                      aria-label="删除动作组"
                      onClick={removeGroup}
                    >
                      <IconTrash size={14} />
                    </button>
                  )}
                </div>
              </div>

              {groupItems.length === 0 && (
                <div className="empty" style={{ padding: "22px 0 10px" }}>
                  {selectedGroup.isDefault
                    ? "这个动作组还没有动作，去「所有」里点加入会按标签自动归入"
                    : "这个动作组还没有动作，点「添加动作」从动作库里挑几个"}
                </div>
              )}

              {groupItems.map((e) => (
                <div
                  key={e.id}
                  className="group-item"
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
                        fontSize: 11.5,
                        color: "var(--text-3)",
                        marginTop: 2,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {MUSCLE_LABELS[e.primaryMuscle]} · {e.nameEn}
                    </div>
                  </div>
                  <button
                    className="btn ghost sm"
                    style={{ padding: '6px 8px' }}
                    aria-label="从动作组移除"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      removeExerciseFromGroup(selectedGroup.id, e.id);
                    }}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <ExerciseDetailSheet
        exercise={detail}
        onClose={() => setDetail(null)}
        groupMode={tab === "all"}
      />

      {/* 新建自定义动作组 */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建动作组"
      >
        <div className="field">
          <label>动作组名称</label>
          <input
            placeholder="例如：居家哑铃 / 胸肩同练"
            value={groupName}
            maxLength={12}
            onChange={(e) => setGroupName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitCreateGroup();
            }}
          />
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--text-3)",
            marginBottom: 14,
            lineHeight: 1.6,
          }}
        >
          自带 8 个默认动作组（按标签自动归类），最多再创建 {CUSTOM_GROUP_LIMIT}{" "}
          个自定义动作组，已创建 {customGroups.length} 个。
        </div>
        <button
          className="btn block"
          disabled={customGroups.length >= CUSTOM_GROUP_LIMIT}
          onClick={submitCreateGroup}
        >
          {customGroups.length >= CUSTOM_GROUP_LIMIT
            ? `已达上限（${CUSTOM_GROUP_LIMIT}/${CUSTOM_GROUP_LIMIT}）`
            : "创建动作组"}
        </button>
      </Sheet>

      {/* 向当前动作组添加动作 */}
      <Sheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={`添加到「${selectedGroup?.name ?? ""}」`}
        height="70dvh"
      >
        <input
          placeholder="搜索动作 / 英文名 / 器材"
          value={addQuery}
          onChange={(e) => setAddQuery(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        {addableExercises.length === 0 && (
          <div className="empty">动作库里的动作都已在该组中</div>
        )}
        {addableExercises.map((e) => (
          <div key={e.id} className="group-item" style={{ cursor: "default" }}>
            <ExerciseMedia
              exerciseId={e.id}
              muscle={e.primaryMuscle}
              size={44}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</div>
              <div
                style={{
                  fontSize: 11.5,
                  color: "var(--text-3)",
                  marginTop: 2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {MUSCLE_LABELS[e.primaryMuscle]} · {e.nameEn}
              </div>
            </div>
            <button
              className="btn ghost-accent sm"
              style={{ padding: "5px 10px", fontSize: 11.5 }}
              onClick={() => {
                if (!selectedGroup) return;
                const err = addExerciseToGroup(selectedGroup.id, e.id);
                if (err) toast(err, "error");
                else toast(`已加入「${selectedGroup.name}」`, "ok");
              }}
            >
              加入
            </button>
          </div>
        ))}
      </Sheet>
    </div>
  );
}
