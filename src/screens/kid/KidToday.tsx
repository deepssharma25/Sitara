/* KID — Today: the heart of the product. ≤5 chore cards, one-tap "Done!".
   Header with avatar + Tara, a streak button and today's progress bar, the
   sorted task list, and the sleeping-Tara empty state. */
import { useMemo, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import type { Task } from "@/domain/types";
import { Icon, Tara, Flame } from "@/icons";
import { useT, useQuote } from "@/i18n";
import { TaskCard } from "./TaskCard";
import { DoneFlow } from "./DoneFlow";

const MASCOT = "Tara";

export function KidToday() {
  const { activeKid, tasksForActiveKid, completeTask } = useAppData();
  const t = useT();
  const quote = useQuote("today", activeKid?.name);
  const [doneTask, setDoneTask] = useState<Task | null>(null);

  const doneCount = useMemo(
    () => tasksForActiveKid.filter((t) => t.state === "awaiting" || t.state === "verified").length,
    [tasksForActiveKid],
  );

  if (!activeKid) return null;

  const total = tasksForActiveKid.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const allDone = total === 0;
  const taraMood = doneCount === total && total > 0 ? "cheer" : "happy";

  return (
    <div style={{ position: "relative", zIndex: 1, maxWidth: 600, margin: "0 auto", padding: "16px 16px 8px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 6 }}>
        <div style={{ width: 58, height: 58, borderRadius: "50%", background: "var(--card2)", border: "3px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={activeKid.avatar} size={46} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: "var(--ink2)" }}>{t("today.greeting")}</div>
          <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 30, lineHeight: 1.05 }}>
            {activeKid.name}
          </h1>
        </div>
        <div className="anim-floaty tara-glow">
          <Tara mood={taraMood} size={92} />
        </div>
      </div>

      {/* Streak + today progress */}
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <div style={{ flex: 1, minHeight: 54, display: "flex", alignItems: "center", gap: 9, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "8px 14px", boxShadow: "var(--shadow-sm)" }}>
          <Flame size={30} />
          <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, color: "var(--ink)" }}>
            {t("today.dayStreak", { n: activeKid.streak })}
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 54, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "8px 14px", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 13, color: "var(--ink2)" }}>
            <span>{t("today.today")}</span>
            <span style={{ color: "var(--ink)" }}>{doneCount}/{total}</span>
          </div>
          <div style={{ height: 10, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 999, background: "linear-gradient(90deg, var(--marigold), var(--star))", transition: "width .6s cubic-bezier(.22,1,.36,1)" }} />
          </div>
        </div>
      </div>

      {/* Empty state */}
      {allDone && (
        <div className="anim-fadeup" style={{ marginTop: 26, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 28, padding: "34px 22px", textAlign: "center", boxShadow: "var(--shadow)" }}>
          <div className="tara-glow" style={{ display: "inline-block" }}>
            <Tara mood="sleep" size={130} />
          </div>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 24, marginTop: 10 }}>
            {t("today.emptyTitle")}
          </div>
          <div style={{ color: "var(--ink2)", fontWeight: 700, marginTop: 6 }}>
            {t("today.emptyBody", { mascot: MASCOT })}
          </div>
        </div>
      )}

      {/* Tara's line of the day */}
      {!allDone && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, background: "var(--marigold-soft)", borderRadius: 18, padding: "10px 14px" }}>
          <span style={{ flexShrink: 0, lineHeight: 0 }}>
            <Tara mood="happy" size={34} />
          </span>
          <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--marigold-deep)", lineHeight: 1.35 }}>{quote}</span>
        </div>
      )}

      {/* Task list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
        {tasksForActiveKid.map((task) => (
          <TaskCard key={task.id} task={task} onDone={setDoneTask} />
        ))}
      </div>

      {/* Completion flow overlay */}
      {doneTask && (
        <DoneFlow
          task={doneTask}
          kidName={activeKid.name}
          onCancel={() => setDoneTask(null)}
          onComplete={async (photo) => {
            await completeTask(doneTask.id, photo);
            setDoneTask(null);
          }}
        />
      )}
    </div>
  );
}
