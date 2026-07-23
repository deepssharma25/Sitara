/* PARENT — Home: the console dashboard. Greeting, the review-to-approve CTA,
   the headline "avg wait" metric paired with the social help-nudge, a compact
   "this week" sibling comparison, a card per child (stars, streak, garden, a
   7-day activity strip, verified/awaiting split, chores) and the family
   favourite. Metrics read from the timestamped activity log, not vanity totals.
   English follows the chosen app language. */
import { useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useToast } from "@/app/ToastProvider";
import { gardenProgress } from "@/domain/garden";
import {
  avgWaitMinutes,
  weekCountForKid,
  weekStripForKid,
  last7Days,
} from "@/domain/insights";
import type { ActivityEvent, Kid, Task, TaskState } from "@/domain/types";
import { Icon, Glyph } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT, type StringKey } from "@/i18n";

type TFn = ReturnType<typeof useT>;

/** Local "YYYY-MM-DD" for a date. */
function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Is this chore actually scheduled for today? A "Weekends" chore won't show on
    a Tuesday; a one-off shows on its date (or if undated, until it's dealt with).
    Lets the parent switch between a real "today" list and the full week. */
function isDueToday(task: Task): boolean {
  const now = new Date();
  const today = ymd(now);
  if (task.freq === "once") return task.onDate ? task.onDate === today : true;
  if (task.startsOn && today < task.startsOn) return false;
  if (task.endsOn && today > task.endsOn) return false;
  const days = task.days ?? [];
  const weekday = (now.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  return days.length === 0 || days.includes(weekday);
}

/** A compact, human read of when a chore happens: "Every day · 5:30 PM",
    "Mon Wed Fri", "Weekends", "Jul 20". Surfaced on the parent's chore list so
    "when is this due" is answered, not left to guess. */
function scheduleLabel(task: Task, t: TFn, lang: string): string {
  const time = task.remindAt
    ? " · " + new Date(`2000-01-01T${task.remindAt}`).toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" })
    : "";
  if (task.freq === "once") {
    const day = task.onDate
      ? new Date(task.onDate + "T00:00").toLocaleDateString(lang, { day: "numeric", month: "short" })
      : t("p.freq.once");
    return day + time;
  }
  const days = task.days ?? [];
  const has = (arr: number[]) => arr.length === days.length && arr.every((d) => days.includes(d));
  let base: string;
  if (days.length === 0 || days.length === 7) base = t("p.freq.daily");
  else if (has([0, 1, 2, 3, 4])) base = t("p.freq.schooldays");
  else if (has([5, 6])) base = t("p.freq.weekend");
  else base = days.map((d) => new Date(2024, 0, 1 + d).toLocaleDateString(lang, { weekday: "short" })).join(" ");
  return base + time;
}

const STATE_CHIP: Record<TaskState, { key: StringKey; bg: string; color: string }> = {
  pending: { key: "p.state.pending", bg: "var(--card2)", color: "var(--ink2)" },
  awaiting: { key: "p.state.awaiting", bg: "var(--marigold-soft)", color: "var(--marigold-deep)" },
  verified: { key: "p.state.verified", bg: "var(--good-soft)", color: "var(--good)" },
  redo: { key: "p.state.redo", bg: "var(--redo-soft)", color: "var(--redo)" },
};

export function Dashboard({
  onVerify,
  onAssign,
}: {
  onVerify: () => void;
  onAssign: (kidId: string) => void;
}) {
  const t = useT();
  const { kids, awaitingTasks, activity, verifierName, can, grantBonus } = useAppData();
  const toast = useToast();
  const [bonusFor, setBonusFor] = useState<Kid | null>(null);
  const [view, setView] = useState<"today" | "week">("today");

  const avgWait = avgWaitMinutes(awaitingTasks);
  const showAttention = awaitingTasks.length > 0 && can.verify;

  return (
    <div style={{ marginTop: 6 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
        {t("p.dash.greeting", { name: verifierName })}
      </h1>
      <p style={{ margin: "2px 0 0", fontWeight: 700, color: "var(--ink2)" }}>{t("p.dash.subtitle")}</p>

      {/* One calm "to review" card: the count + avg wait, and a clear Review
          button. Neutral card colour (not alarm-red), one explicit CTA. */}
      {showAttention && (
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 22, padding: 14, boxShadow: "var(--shadow-sm)" }}>
          <span style={{ width: 46, height: 46, borderRadius: 14, background: "var(--marigold-soft)", color: "var(--marigold-deep)", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Glyph name="check" size={24} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16.5, color: "var(--ink)", lineHeight: 1.15 }}>
              {awaitingTasks.length === 1 ? t("p.dash.bannerOne") : t("p.dash.banner", { n: awaitingTasks.length })}
            </div>
            <div style={{ fontWeight: 800, fontSize: 12.5, color: "var(--ink2)", marginTop: 2 }}>
              {t("p.insights.mins", { n: avgWait })} · {t("p.dash.headlineWait")}
            </div>
          </div>
          <button
            onClick={onVerify}
            className="chunky"
            style={{ flexShrink: 0, cursor: "pointer", border: "none", borderRadius: 14, background: "var(--marigold)", color: "var(--on-marigold)", padding: "11px 16px", minHeight: 44, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)" }}
          >
            {t("p.dash.reviewNow")}
          </button>
        </div>
      )}

      {/* Per-child cards ARE the side-by-side view. A single Today / Week filter
          switches every card's chore list between what's due today and the full
          recurring set — so the list isn't mistaken for "the whole week". */}
      {kids.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 18, marginBottom: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--ink3)" }}>
            {view === "today" ? t("p.dash.choresToday") : t("p.dash.choresWeek")}
          </span>
          <div style={{ display: "flex", gap: 3, background: "var(--card2)", borderRadius: 999, padding: 3 }}>
            {(["today", "week"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                style={{ cursor: "pointer", border: "none", borderRadius: 999, padding: "5px 12px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5, background: view === v ? "var(--marigold)" : "transparent", color: view === v ? "var(--on-marigold)" : "var(--ink3)" }}
              >
                {v === "today" ? t("p.dash.viewToday") : t("p.dash.viewWeek")}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 14, marginTop: 10 }}>
        {kids.map((kid) => (
          <ChildCard key={kid.id} kid={kid} activity={activity} view={view} canAssign={can.assign} canBonus={can.grantBonus} onAssign={() => onAssign(kid.id)} onBonus={() => setBonusFor(kid)} />
        ))}
      </div>

      {bonusFor && (
        <BonusDialog
          kid={bonusFor}
          onCancel={() => setBonusFor(null)}
          onGrant={async (stars, note) => {
            const kidName = bonusFor.name;
            setBonusFor(null);
            await grantBonus(bonusFor.id, stars, verifierName, note);
            toast(t("p.bonus.granted", { n: stars, name: kidName }));
          }}
        />
      )}
    </div>
  );
}

/** A grown-up hands a child extra appreciation stars (1–3) with an optional
    note. Kept small and warm — this is a gesture, not an economy control. */
function BonusDialog({ kid, onCancel, onGrant }: { kid: Kid; onCancel: () => void; onGrant: (stars: number, note?: string) => void }) {
  const t = useT();
  const [stars, setStars] = useState(1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 260, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }} onClick={onCancel}>
      <div className="anim-popin" onClick={(e) => e.stopPropagation()} style={{ width: "min(400px, 94vw)", background: "var(--card)", borderRadius: 28, padding: "24px 20px", boxShadow: "var(--shadow)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Icon name={kid.avatar} size={38} />
          </span>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, lineHeight: 1.15 }}>{t("p.bonus.title", { name: kid.name })}</div>
        </div>

        <div style={{ fontWeight: 800, fontSize: 12.5, color: "var(--ink3)", marginTop: 16 }}>{t("p.bonus.howMany")}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
          {[1, 2, 3].map((n) => {
            const on = n === stars;
            return (
              <button key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} style={{ flex: 1, minHeight: 52, cursor: "pointer", borderRadius: 14, border: `2px solid ${on ? "var(--marigold)" : "var(--line)"}`, background: on ? "var(--marigold-soft)" : "var(--card)", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                {Array.from({ length: n }).map((_, i) => (
                  <Star key={i} size={17} />
                ))}
              </button>
            );
          })}
        </div>

        <div style={{ fontWeight: 800, fontSize: 12.5, color: "var(--ink3)", marginTop: 16 }}>{t("p.bonus.noteLabel")}</div>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={80}
          placeholder={t("p.bonus.notePlaceholder")}
          style={{ marginTop: 6, width: "100%", boxSizing: "border-box", minHeight: 44, borderRadius: 12, padding: "8px 12px", background: "var(--card2)", color: "var(--ink)", border: "2px solid var(--line)", fontFamily: "Nunito, system-ui, sans-serif", fontWeight: 700, fontSize: 14 }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button onClick={onCancel} disabled={busy} style={{ flex: 1, minHeight: 50, cursor: "pointer", borderRadius: 16, border: "2px solid var(--line)", background: "var(--card2)", color: "var(--ink2)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5 }}>
            {t("p.cancel")}
          </button>
          <button
            onClick={() => {
              setBusy(true);
              onGrant(stars, note.trim() || undefined);
            }}
            disabled={busy}
            className="chunky"
            style={{ flex: 1.4, minHeight: 50, cursor: "pointer", border: "none", borderRadius: 16, background: "var(--marigold)", color: "var(--on-marigold)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)", opacity: busy ? 0.7 : 1 }}
          >
            {t("p.bonus.grant")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A 7-day Mon..Sun dot strip; day letters localized via the app language. */
function WeekStrip({ strip, lang }: { strip: boolean[]; lang: string }) {
  const days = last7Days();
  return (
    <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
      {strip.map((active, i) => {
        const letter = days[i].toLocaleDateString(lang, { weekday: "narrow" });
        const isToday = i === strip.length - 1;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div
              title={days[i].toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "short" })}
              style={{ width: "100%", maxWidth: 26, aspectRatio: "1", borderRadius: 8, background: active ? "var(--good)" : "var(--card2)", border: isToday ? "2px solid var(--marigold)" : "2px solid transparent", display: "grid", placeItems: "center" }}
            >
              {active && <Glyph name="check" size={13} />}
            </div>
            <span style={{ fontSize: 9.5, fontWeight: 800, color: "var(--ink3)" }}>{letter}</span>
          </div>
        );
      })}
    </div>
  );
}

function ChildCard({ kid, activity, view, canAssign, canBonus, onAssign, onBonus }: { kid: Kid; activity: ActivityEvent[]; view: "today" | "week"; canAssign: boolean; canBonus: boolean; onAssign: () => void; onBonus: () => void }) {
  const t = useT();
  const L = useLoc();
  const { lang } = useSettings();
  const { tasksForKid } = useAppData();
  const allTasks = tasksForKid(kid.id);
  const kidTasks = view === "today" ? allTasks.filter(isDueToday) : allTasks;
  const prog = gardenProgress(kid.lifetime);
  const strip = weekStripForKid(kid.id, activity);
  const weekN = weekCountForKid(kid.id, activity);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box", background: "var(--card)", border: "2px solid var(--line)", borderRadius: 24, padding: 16, boxShadow: "var(--shadow-sm)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={kid.avatar} size={36} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19 }}>{kid.name}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 2, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--ink2)" }}>
              <Star size={13} /> {kid.stars}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--ink2)" }}>
              <Glyph name="flame" size={13} /> {t("p.dash.dayValue", { n: kid.streak })}
            </span>
            {/* clear per-child weekly stat — no vague bar needed */}
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--good)" }}>
              <Glyph name="check" size={13} /> {weekN} {t("p.dash.thisWeek")}
            </span>
          </div>
        </div>
      </div>

      {/* 7-day activity strip (from the timestamped log) */}
      <WeekStrip strip={strip} lang={lang} />

      {/* garden progress — one bar, meaningful (lifetime → next garden) */}
      <div style={{ marginTop: 12, fontWeight: 800, fontSize: 12, color: "var(--ink3)" }}>
        {prog.isMax ? t("p.dash.gardenGrown") : t("p.dash.toGarden", { n: prog.toNext, name: L(prog.next!.name) })}
      </div>
      <div style={{ marginTop: 5, height: 10, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${prog.pct}%`, borderRadius: 999, background: "linear-gradient(90deg, #6BC17D, var(--teal))" }} />
      </div>

      {/* chores for the chosen view: name + when it's due + status */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
        {allTasks.length === 0 ? (
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink3)" }}>{t("p.dash.noChores")}</div>
        ) : kidTasks.length === 0 ? (
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink3)" }}>{t("p.dash.noToday")}</div>
        ) : (
          kidTasks.map((task) => (
            <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Icon name={task.icon} size={28} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{L(task.title)}</div>
                <div style={{ fontWeight: 700, fontSize: 10.5, color: "var(--ink3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{scheduleLabel(task, t, lang)}</div>
              </div>
              <span style={{ flexShrink: 0, background: STATE_CHIP[task.state].bg, color: STATE_CHIP[task.state].color, borderRadius: 999, padding: "2px 9px", fontWeight: 800, fontSize: 11 }}>
                {t(STATE_CHIP[task.state].key)}
              </span>
            </div>
          ))
        )}
      </div>

      {(canAssign || canBonus) && (
        <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 14 }}>
          {canBonus && (
            <button
              onClick={onBonus}
              style={{ flex: 1, minHeight: 44, cursor: "pointer", border: "2px solid var(--marigold)", borderRadius: 14, background: "var(--marigold-soft)", color: "var(--ink)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14 }}
            >
              {t("p.bonus.give")}
            </button>
          )}
          {canAssign && (
            <button
              onClick={onAssign}
              style={{ flex: 1, minHeight: 44, cursor: "pointer", border: "2px solid var(--line)", borderRadius: 14, background: "var(--card)", color: "var(--teal-text)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14 }}
            >
              {t("p.dash.assign")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
