/* PARENT — Home: the console dashboard. Greeting, the review-to-approve CTA,
   at-a-glance family metrics (folded in from the old Insights tab), a card per
   child (stars, streak, garden progress, verified/awaiting split, chores), and
   the family-favourite chore. English follows the chosen app language. */
import type { ReactNode } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { gardenProgress } from "@/domain/garden";
import type { Kid, Localized, TaskState } from "@/domain/types";
import { Icon, Glyph } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT, type StringKey } from "@/i18n";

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
  const L = useLoc();
  const { kids, awaitingTasks, verifierName, tasksForKid } = useAppData();

  const totalLifetime = kids.reduce((s, k) => s + k.lifetime, 0);
  const bestStreak = kids.reduce((m, k) => Math.max(m, k.streak), 0);

  // Average wait for a shabash across chores currently awaiting approval.
  const waits = awaitingTasks.map((task) => task.minutesAgo ?? 0);
  const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0;
  const slow = avgWait > 60;

  // Family-favourite: the chore assigned most across all kids.
  const counts = new Map<string, { count: number; icon: Kid["avatar"]; title: Localized }>();
  for (const kid of kids) {
    for (const task of tasksForKid(kid.id)) {
      const prev = counts.get(task.title.en);
      counts.set(task.title.en, { count: (prev?.count ?? 0) + 1, icon: task.icon, title: task.title });
    }
  }
  const favourite = [...counts.values()].sort((a, b) => b.count - a.count)[0];

  return (
    <div style={{ marginTop: 6 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
        {t("p.dash.greeting", { name: verifierName })}
      </h1>
      <p style={{ margin: "2px 0 0", fontWeight: 700, color: "var(--ink2)" }}>{t("p.dash.subtitle")}</p>

      {/* Review-to-approve CTA */}
      {awaitingTasks.length > 0 && (
        <button
          onClick={onVerify}
          className="chunky"
          style={{ marginTop: 14, width: "100%", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, background: "var(--marigold)", color: "var(--on-marigold)", borderRadius: 20, padding: "14px 16px", textAlign: "left", ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)" }}
        >
          <span style={{ width: 40, height: 40, borderRadius: 12, background: "var(--on-marigold)", color: "var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Glyph name="check" size={22} />
          </span>
          <span style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17 }}>
              {awaitingTasks.length === 1 ? t("p.dash.bannerOne") : t("p.dash.banner", { n: awaitingTasks.length })}
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, opacity: 0.85 }}>{t("p.dash.bannerTap")}</div>
          </span>
        </button>
      )}

      {/* At-a-glance metrics (was the Insights tab) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: 12, marginTop: 14 }}>
        <StatCard icon={<Star size={20} />} value={String(totalLifetime)} label={t("p.dash.statStars")} />
        <StatCard icon={<Glyph name="flame" size={20} />} value={t("p.dash.dayValue", { n: bestStreak })} label={t("p.dash.statStreak")} />
        <StatCard icon={<Glyph name="clock" size={20} />} value={String(awaitingTasks.length)} label={t("p.dash.awaiting")} />
        <StatCard icon={<Glyph name="clock" size={20} />} value={t("p.insights.mins", { n: avgWait })} label={t("p.dash.avgWait")} tone={slow ? "warn" : undefined} />
      </div>

      {/* >1hr nudge — the one insight worth surfacing on Home */}
      {slow && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, background: "var(--redo-soft)", color: "var(--redo)", borderRadius: 14, padding: "10px 12px", fontWeight: 800, fontSize: 12.5 }}>
          <Glyph name="warn" size={16} /> {t("p.insights.slowWarn")}
        </div>
      )}

      {/* Per-child cards */}
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 14, marginTop: 14 }}>
        {kids.map((kid) => (
          <ChildCard key={kid.id} kid={kid} onAssign={() => onAssign(kid.id)} />
        ))}
      </div>

      {/* Family favourite */}
      {favourite && favourite.count > 1 && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: "12px 14px", boxShadow: "var(--shadow-sm)" }}>
          <span style={{ width: 44, height: 44, borderRadius: 14, background: "var(--card2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Icon name={favourite.icon} size={34} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--ink3)" }}>{t("p.insights.mostAssigned")}</div>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16 }}>{L(favourite.title)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label, tone }: { icon: ReactNode; value: string; label: string; tone?: "warn" }) {
  const warn = tone === "warn";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: warn ? "var(--redo-soft)" : "var(--card)", border: `2px solid ${warn ? "var(--redo-soft)" : "var(--line)"}`, borderRadius: 20, padding: "14px 16px", boxShadow: "var(--shadow-sm)" }}>
      <span style={{ width: 42, height: 42, borderRadius: 14, background: warn ? "var(--card)" : "var(--card2)", color: warn ? "var(--redo)" : "var(--ink2)", display: "grid", placeItems: "center", flexShrink: 0 }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 22, lineHeight: 1, color: warn ? "var(--redo)" : "var(--ink)" }}>{value}</div>
        <div style={{ fontWeight: 700, fontSize: 12.5, color: warn ? "var(--redo)" : "var(--ink2)" }}>{label}</div>
      </div>
    </div>
  );
}

function ChildCard({ kid, onAssign }: { kid: Kid; onAssign: () => void }) {
  const t = useT();
  const L = useLoc();
  const { tasksForKid } = useAppData();
  const kidTasks = tasksForKid(kid.id);
  const prog = gardenProgress(kid.lifetime);

  const verified = kidTasks.filter((task) => task.state === "verified").length;
  const awaiting = kidTasks.filter((task) => task.state === "awaiting").length;
  const barTotal = Math.max(1, verified + awaiting);

  return (
    <div style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 24, padding: 16, boxShadow: "var(--shadow-sm)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={kid.avatar} size={36} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19 }}>{kid.name}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--ink2)" }}>
              <Star size={13} /> {kid.stars}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 12.5, color: "var(--ink2)" }}>
              <Glyph name="flame" size={13} /> {kid.streak}d
            </span>
          </div>
        </div>
      </div>

      {/* garden progress */}
      <div style={{ marginTop: 12, fontWeight: 800, fontSize: 12, color: "var(--ink3)" }}>
        {prog.isMax ? t("p.dash.gardenGrown") : t("p.dash.toGarden", { n: prog.toNext, name: L(prog.next!.name) })}
      </div>
      <div style={{ marginTop: 5, height: 10, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${prog.pct}%`, borderRadius: 999, background: "linear-gradient(90deg, #6BC17D, var(--teal))" }} />
      </div>

      {/* verified vs awaiting split (folded in from Insights) */}
      {verified + awaiting > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", height: 12, borderRadius: 999, overflow: "hidden", background: "var(--card2)" }}>
            <div style={{ width: `${(verified / barTotal) * 100}%`, background: "var(--good)" }} />
            <div style={{ width: `${(awaiting / barTotal) * 100}%`, background: "var(--marigold)" }} />
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 6, fontWeight: 800, fontSize: 11.5 }}>
            <span style={{ color: "var(--good)" }}>● {t("p.insights.verified", { n: verified })}</span>
            <span style={{ color: "var(--marigold-deep)" }}>● {t("p.insights.awaiting", { n: awaiting })}</span>
          </div>
        </div>
      )}

      {/* task chips */}
      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 12 }}>
        {kidTasks.length === 0 ? (
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink3)" }}>{t("p.dash.noChores")}</div>
        ) : (
          kidTasks.map((task) => (
            <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name={task.icon} size={26} />
              <span style={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{L(task.title)}</span>
              <span style={{ flexShrink: 0, background: STATE_CHIP[task.state].bg, color: STATE_CHIP[task.state].color, borderRadius: 999, padding: "2px 9px", fontWeight: 800, fontSize: 11 }}>
                {t(STATE_CHIP[task.state].key)}
              </span>
            </div>
          ))
        )}
      </div>

      <button
        onClick={onAssign}
        style={{ marginTop: 14, width: "100%", minHeight: 44, cursor: "pointer", border: "2px dashed var(--teal)", borderRadius: 14, background: "var(--teal-soft)", color: "var(--teal-text)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14 }}
      >
        {t("p.dash.assign")}
      </button>
    </div>
  );
}
