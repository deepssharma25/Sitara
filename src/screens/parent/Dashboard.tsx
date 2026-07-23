/* PARENT — Home: the console dashboard. Greeting, the review-to-approve CTA,
   the headline "avg wait" metric paired with the social help-nudge, a compact
   "this week" sibling comparison, a card per child (stars, streak, garden, a
   7-day activity strip, verified/awaiting split, chores) and the family
   favourite. Metrics read from the timestamped activity log, not vanity totals.
   English follows the chosen app language. */
import { useState, type ReactNode } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useToast } from "@/app/ToastProvider";
import { gardenProgress } from "@/domain/garden";
import {
  avgWaitMinutes,
  familyWeekCount,
  weekCountForKid,
  weekStripForKid,
  last7Days,
} from "@/domain/insights";
import type { ActivityEvent, Kid, Localized, TaskState } from "@/domain/types";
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
  const { kids, adults, awaitingTasks, activity, verifierName, tasksForKid, can, grantBonus } = useAppData();
  const toast = useToast();
  const [bonusFor, setBonusFor] = useState<Kid | null>(null);

  const bestStreak = kids.reduce((m, k) => Math.max(m, k.streak), 0);
  const avgWait = avgWaitMinutes(awaitingTasks);
  const slow = avgWait > 60;
  const weekTotal = familyWeekCount(activity);

  // The grown-ups (beyond parents) who could pitch in with verifying.
  const helperNames = adults.filter((a) => a.role !== "parent").map((a) => a.name);
  const nudgeNames = helperNames.length ? helperNames.join(", ") : t("p.dash.aGrownup");

  // Family-favourite: the chore assigned most across all kids.
  const counts = new Map<string, { count: number; icon: Kid["avatar"]; title: Localized }>();
  for (const kid of kids) {
    for (const task of tasksForKid(kid.id)) {
      const prev = counts.get(task.title.en);
      counts.set(task.title.en, { count: (prev?.count ?? 0) + 1, icon: task.icon, title: task.title });
    }
  }
  const favourite = [...counts.values()].sort((a, b) => b.count - a.count)[0];

  // For the "side by side" bars, scale to the busiest child this week.
  const weekMax = Math.max(1, ...kids.map((k) => weekCountForKid(k.id, activity)));

  return (
    <div style={{ marginTop: 6 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
        {t("p.dash.greeting", { name: verifierName })}
      </h1>
      <p style={{ margin: "2px 0 0", fontWeight: 700, color: "var(--ink2)" }}>{t("p.dash.subtitle")}</p>

      {/* Review-to-approve CTA — the single primary place the awaiting count lives */}
      {awaitingTasks.length > 0 && can.verify && (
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

      {/* Headline metric: average wait for a cheer — the standout, paired with
          the social help-nudge exactly when it matters (waiting over an hour). */}
      <div style={{ marginTop: 14, background: slow ? "var(--redo-soft)" : "var(--card)", border: `2px solid ${slow ? "var(--redo-soft)" : "var(--line)"}`, borderRadius: 22, padding: 16, boxShadow: "var(--shadow-sm)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 52, height: 52, borderRadius: 16, background: slow ? "var(--card)" : "var(--card2)", color: slow ? "var(--redo)" : "var(--ink2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Glyph name="clock" size={28} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 34, lineHeight: 1, color: slow ? "var(--redo)" : "var(--ink)" }}>
              {awaitingTasks.length ? t("p.insights.mins", { n: avgWait }) : "—"}
            </div>
            <div style={{ fontWeight: 800, fontSize: 13, color: slow ? "var(--redo)" : "var(--ink2)" }}>{t("p.dash.headlineWait")}</div>
          </div>
        </div>
        {slow && (
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, background: "var(--card)", color: "var(--redo)", borderRadius: 14, padding: "10px 12px", fontWeight: 800, fontSize: 12.5, lineHeight: 1.3 }}>
            <Glyph name="warn" size={16} /> {t("p.dash.slowNudge", { names: nudgeNames })}
          </div>
        )}
      </div>

      {/* Two supporting metrics: real "done this week", and best streak */}
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12, marginTop: 12 }}>
        <StatCard icon={<Glyph name="check" size={20} />} value={String(weekTotal)} label={t("p.dash.weekDone")} />
        <StatCard icon={<Glyph name="flame" size={20} />} value={t("p.dash.dayValue", { n: bestStreak })} label={t("p.dash.statStreak")} />
      </div>

      {/* This week, side by side — are the siblings roughly balanced? */}
      {kids.length > 0 && (
        <div style={{ marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 22, padding: 16, boxShadow: "var(--shadow-sm)" }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--ink3)" }}>{t("p.dash.weekTitle")}</div>
          {weekTotal === 0 ? (
            <div style={{ marginTop: 8, fontWeight: 700, fontSize: 13, color: "var(--ink3)" }}>{t("p.dash.weekNone")}</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
              {kids.map((kid) => {
                const n = weekCountForKid(kid.id, activity);
                return (
                  <div key={kid.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <Icon name={kid.avatar} size={26} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 13 }}>
                        <span>{kid.name}</span>
                        <span style={{ color: "var(--ink2)" }}>{n} {t("p.dash.weekDoneShort")}</span>
                      </div>
                      <div style={{ marginTop: 4, height: 10, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(n / weekMax) * 100}%`, borderRadius: 999, background: "linear-gradient(90deg, var(--marigold), var(--marigold-deep))" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Per-child cards */}
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 14, marginTop: 14 }}>
        {kids.map((kid) => (
          <ChildCard key={kid.id} kid={kid} activity={activity} canAssign={can.assign} canBonus={can.grantBonus} onAssign={() => onAssign(kid.id)} onBonus={() => setBonusFor(kid)} />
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

function StatCard({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: "14px 16px", boxShadow: "var(--shadow-sm)" }}>
      <span style={{ width: 42, height: 42, borderRadius: 14, background: "var(--card2)", color: "var(--ink2)", display: "grid", placeItems: "center", flexShrink: 0 }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 22, lineHeight: 1, color: "var(--ink)" }}>{value}</div>
        <div style={{ fontWeight: 700, fontSize: 12.5, color: "var(--ink2)" }}>{label}</div>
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

function ChildCard({ kid, activity, canAssign, canBonus, onAssign, onBonus }: { kid: Kid; activity: ActivityEvent[]; canAssign: boolean; canBonus: boolean; onAssign: () => void; onBonus: () => void }) {
  const t = useT();
  const L = useLoc();
  const { lang } = useSettings();
  const { tasksForKid } = useAppData();
  const kidTasks = tasksForKid(kid.id);
  const prog = gardenProgress(kid.lifetime);
  const strip = weekStripForKid(kid.id, activity);
  const weekN = weekCountForKid(kid.id, activity);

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
        <span style={{ flexShrink: 0, textAlign: "right" }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, lineHeight: 1, color: "var(--good)" }}>{weekN}</div>
          <div style={{ fontWeight: 800, fontSize: 10, color: "var(--ink3)" }}>{t("p.dash.weekDoneShort")}</div>
        </span>
      </div>

      {/* 7-day activity strip (from the timestamped log) */}
      <WeekStrip strip={strip} lang={lang} />

      {/* garden progress */}
      <div style={{ marginTop: 12, fontWeight: 800, fontSize: 12, color: "var(--ink3)" }}>
        {prog.isMax ? t("p.dash.gardenGrown") : t("p.dash.toGarden", { n: prog.toNext, name: L(prog.next!.name) })}
      </div>
      <div style={{ marginTop: 5, height: 10, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${prog.pct}%`, borderRadius: 999, background: "linear-gradient(90deg, #6BC17D, var(--teal))" }} />
      </div>

      {/* verified vs awaiting split (today) */}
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

      {(canAssign || canBonus) && (
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          {canBonus && (
            <button
              onClick={onBonus}
              style={{ flex: 1, minHeight: 44, cursor: "pointer", border: "2px solid var(--marigold)", borderRadius: 14, background: "var(--marigold-soft)", color: "var(--marigold-deep)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14 }}
            >
              {t("p.bonus.give")}
            </button>
          )}
          {canAssign && (
            <button
              onClick={onAssign}
              style={{ flex: 1, minHeight: 44, cursor: "pointer", border: "2px dashed var(--teal)", borderRadius: 14, background: "var(--teal-soft)", color: "var(--teal-text)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14 }}
            >
              {t("p.dash.assign")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
