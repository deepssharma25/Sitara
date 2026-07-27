/* One chore row on the kid's Today screen. The action + secondary affordance
   depend on the task state (pending / awaiting / verified / redo). */
import type { Task } from "@/domain/types";
import { Icon } from "@/icons";
import { Button, ChunkyButton, HalfStar, Star, useLoc } from "@/components/ui";
import { useT } from "@/i18n";

export function TaskCard({ task, onDone }: { task: Task; onDone: (task: Task) => void }) {
  const t = useT();
  const L = useLoc();
  const borderCol =
    task.state === "verified"
      ? "var(--good-soft)"
      : task.state === "redo"
        ? "var(--redo-soft)"
        : "var(--line)";

  return (
    <div
      className="anim-fadeup"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 13,
        background: "var(--card)",
        border: `2px solid ${borderCol}`,
        borderRadius: 26,
        padding: 13,
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 22, background: "var(--card2)", display: "grid", placeItems: "center" }}>
        <Icon name={task.icon} size={62} />
      </div>

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700, fontSize: 19, lineHeight: 1.12, color: "var(--ink)" }}>
          {L(task.title)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--star-soft)", borderRadius: 999, padding: "3px 9px", fontWeight: 800, fontSize: 13, color: "var(--ink)" }}>
            <Star size={15} /> ×{task.stars}
          </span>

          {task.remindAt && task.state === "pending" && (
            <span style={chip("var(--card2)", "var(--ink2)")}>🕒 {task.remindAt}</span>
          )}

          {task.state === "awaiting" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4, width: "100%" }}>
              <span className="anim-pulse" style={{ ...chip("var(--marigold-soft)", "var(--warn-strong)"), alignSelf: "flex-start" }}>
                🕒 {t("task.waiting")}
              </span>
              <span style={{ fontWeight: 700, fontSize: 11.5, color: "var(--ink3)", lineHeight: 1.25 }}>
                {t("task.fullStarSoon")}
              </span>
            </div>
          )}

          {task.state === "verified" && (
            <span style={chip("var(--good-soft)", "var(--good-strong)")}>
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 13 L10 19 L20 6" stroke="var(--good-strong)" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("task.cheerFrom", { name: task.verifiedBy ?? t("task.aGrownUp") })}
            </span>
          )}

          {task.state === "verified" && task.praise && (
            <span style={chip("var(--marigold-soft)", "var(--warn-strong)")}>💛 {L(task.praise)}</span>
          )}

          {task.state === "redo" && task.redoNote && (
            <span style={chip("var(--redo-soft)", "var(--redo-strong)")}>↺ {L(task.redoNote)}</span>
          )}
        </div>
      </div>

      {task.state === "pending" && (
        <ChunkyButton
          onClick={() => onDone(task)}
          style={{ flexShrink: 0, fontSize: 19, borderRadius: 22, padding: "12px 18px", minHeight: 56, minWidth: 88 }}
        >
          {t("task.done")}
        </ChunkyButton>
      )}

      {/* "Again!" is a different action from "Done!" — a redo, not a complete —
          so it gets the outline (secondary) treatment, mirroring the parent
          Verify screen's outline "Ask to redo" beside the solid "Approve". */}
      {task.state === "redo" && (
        <Button
          variant="secondary"
          onClick={() => onDone(task)}
          style={{ flexShrink: 0, fontSize: 17, borderRadius: 22, padding: "12px 16px", minHeight: 56 }}
        >
          {t("task.again")}
        </Button>
      )}

      {task.state === "awaiting" && (
        <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "0 6px" }} aria-label={t("task.halfStarEarned")}>
          <div className="anim-wiggle">
            <HalfStar size={34} />
          </div>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: "var(--ink3)", whiteSpace: "nowrap" }}>{t("task.halfNow")}</span>
        </div>
      )}

      {task.state === "verified" && (
        <div style={{ flexShrink: 0, display: "flex", gap: 2, padding: "0 4px" }}>
          {Array.from({ length: task.stars }).map((_, i) => (
            <Star key={i} size={21} />
          ))}
        </div>
      )}
    </div>
  );
}

function chip(bg: string, color: string): React.CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    background: bg,
    borderRadius: 999,
    padding: "3px 10px",
    fontWeight: 800,
    fontSize: 12.5,
    color,
  };
}
