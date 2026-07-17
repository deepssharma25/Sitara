/* PARENT — Insights: honest, derived-from-current-data stats (no fabricated
   history). Verified vs awaiting per child, average wait for a shabash with a
   >1hr nudge, and the most-loved chore. English-only. */
import { useAppData } from "@/app/AppDataProvider";
import type { Localized } from "@/domain/types";
import { Icon, Glyph, Tara } from "@/icons";
import { useT } from "@/i18n";
import { useLoc } from "@/components/ui";

export function Insights() {
  const t = useT();
  const L = useLoc();
  const { kids, awaitingTasks, tasksForKid } = useAppData();

  // Average wait (minutes) across chores currently awaiting a shabash.
  const waits = awaitingTasks.map((t) => t.minutesAgo ?? 0);
  const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0;
  const slow = avgWait > 60;

  // Most-loved chore: the title that appears most across all chores.
  const counts = new Map<string, { count: number; icon: string; title: Localized }>();
  for (const kid of kids) {
    for (const task of tasksForKid(kid.id)) {
      const prev = counts.get(task.title.en);
      counts.set(task.title.en, { count: (prev?.count ?? 0) + 1, icon: task.icon, title: task.title });
    }
  }
  const mostLoved = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0];

  return (
    <div style={{ marginTop: 6 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>{t("p.insights.title")}</h1>
      <p style={{ margin: "2px 0 0", fontWeight: 700, color: "var(--ink2)" }}>{t("p.insights.subtitle")}</p>

      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12, marginTop: 16 }}>
        <Tile>
          <div style={num}>{t("p.insights.mins", { n: avgWait })}</div>
          <div style={cap}>{t("p.insights.avgWait")}</div>
          {slow && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 7, background: "var(--redo-soft)", color: "var(--redo)", borderRadius: 12, padding: "8px 10px", fontWeight: 800, fontSize: 12.5 }}>
              <Glyph name="warn" size={15} /> {t("p.insights.slowWarn")}
            </div>
          )}
        </Tile>
        <Tile>
          <div style={num}>{awaitingTasks.length}</div>
          <div style={cap}>{t("p.insights.awaitingNow")}</div>
        </Tile>
      </div>

      {/* Per-child verified vs awaiting */}
      <div style={{ margin: "18px 0 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18 }}>{t("p.insights.eachChild")}</div>
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12 }}>
        {kids.map((kid) => {
          const ts = tasksForKid(kid.id);
          const verified = ts.filter((t) => t.state === "verified").length;
          const awaiting = ts.filter((t) => t.state === "awaiting").length;
          const total = Math.max(1, verified + awaiting);
          return (
            <div key={kid.id} style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: 16, boxShadow: "var(--shadow-sm)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center" }}>
                  <Icon name={kid.avatar} size={30} />
                </span>
                <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17 }}>{kid.name}</div>
              </div>
              <div style={{ display: "flex", height: 14, borderRadius: 999, overflow: "hidden", background: "var(--card2)", marginTop: 12 }}>
                <div style={{ width: `${(verified / total) * 100}%`, background: "var(--good)" }} />
                <div style={{ width: `${(awaiting / total) * 100}%`, background: "var(--marigold)" }} />
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 8, fontWeight: 800, fontSize: 12.5 }}>
                <span style={{ color: "var(--good)" }}>● {t("p.insights.verified", { n: verified })}</span>
                <span style={{ color: "var(--marigold-deep)" }}>● {t("p.insights.awaiting", { n: awaiting })}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Most-loved chore */}
      <div style={{ margin: "18px 0 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18 }}>{t("p.insights.mostAssigned")}</div>
      {mostLoved ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: 16, boxShadow: "var(--shadow-sm)" }}>
          <span style={{ width: 56, height: 56, borderRadius: 16, background: "var(--card2)", display: "grid", placeItems: "center" }}>
            <Icon name={mostLoved[1].icon as Parameters<typeof Icon>[0]["name"]} size={44} />
          </span>
          <div>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18 }}>{L(mostLoved[1].title)}</div>
            <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink2)" }}>{t("p.insights.assignedTimes", { n: mostLoved[1].count })}</div>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--ink3)", fontWeight: 700 }}>
          <Tara mood="sleep" size={60} /> {t("p.insights.noData")}
        </div>
      )}
    </div>
  );
}

const num: React.CSSProperties = { fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 34, lineHeight: 1 };
const cap: React.CSSProperties = { fontWeight: 700, fontSize: 13, color: "var(--ink2)", marginTop: 4 };

function Tile({ children }: { children: React.ReactNode }) {
  return <div style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: 16, boxShadow: "var(--shadow-sm)" }}>{children}</div>;
}
