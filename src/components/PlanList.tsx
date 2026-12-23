import { WEEKDAY_LABELS, sameDay } from "../lib/domain";
import { useStore } from "../lib/store";
import type { PlanDay } from "../lib/types";
import { IconPlus } from "./Icon";

interface PlanListProps {
  isTemp: boolean;
  openCreate: () => void;
  week: {
    dates: { weekday: number; date: Date }[];
    today: Date;
    selectedWd: number;
    setSelectedWd: (wd: number) => void;
  };
  temp: {
    tempDays: PlanDay[];
    selectedId: string | null;
    setSelectedTempId: (id: string) => void;
    setAdjustItemId: (id: string | null) => void;
  };
}

export function PlanList({ isTemp, week, temp, openCreate }: PlanListProps) {
  const planDays = useStore((d) => d.planDays);
  const weeklyPlan = useStore((d) => d.weeklyPlan);

  return (
    <div className="week-strip">
      {isTemp ? (
        temp.tempDays.length === 0 ? (
          <span
            style={{
              gridColumn: "span 6",
              fontSize: 12,
              color: "var(--text-3)",
            }}
          >
            还没有临时计划
          </span>
        ) : (
          temp.tempDays.map((d) => (
            <button
              key={d.id}
              className={`week-day${temp.selectedId === d.id ? " on" : ""}`}
              onClick={() => {
                temp.setSelectedTempId(d.id);
                temp.setAdjustItemId(null);
              }}
            >
              <span
                className="wd"
                style={{
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {d.name}
              </span>
              <span className="mark has" />
            </button>
          ))
        )
      ) : (
        week.dates.map(({ weekday, date }) => {
          const planId = weeklyPlan?.[String(weekday)];
          const hasPlan = !!planId && planDays.some((p) => p.id === planId);
          const isToday = sameDay(date, week.today);
          return (
            <button
              key={weekday}
              className={`week-day${week.selectedWd === weekday ? " on" : ""}${isToday ? " today" : ""}`}
              onClick={() => week.setSelectedWd(weekday)}
            >
              <span className="wd">{WEEKDAY_LABELS[weekday - 1]}</span>
              <span className="date mono">{date.getDate()}</span>
              <span className={`mark${hasPlan ? " has" : ""}`} />
            </button>
          );
        })
      )}

      {isTemp && (
        <button
          className="btn ghost-accent sm"
          style={{ padding: "8px 10px", flexShrink: 0 }}
          aria-label="创建临时计划"
          onClick={openCreate}
        >
          <IconPlus size={16} />
        </button>
      )}
    </div>
  );
}
