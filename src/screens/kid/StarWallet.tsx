/* KID — Star Wallet: giant spendable-star count, lifetime badge, a "+½ on the
   way" pulse while chores await verification, a goal card with progress to the
   chosen reward, and the "My coupons" list (pending / approved). */
import { useMemo } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { Icon, Tara } from "@/icons";
import type { IconName } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT, useQuote } from "@/i18n";

interface LedgerRow {
  id: string;
  kind: "earned" | "spent";
  amount: number;
  label: string;
  icon: IconName;
  at: number;
}

export function StarWallet({ onGoShop }: { onGoShop: () => void }) {
  const { activeKid, rewards, redemptionsForActiveKid, tasksForActiveKid, activity } = useAppData();
  const t = useT();
  const L = useLoc();
  const { lang } = useSettings();
  const quote = useQuote("wallet", activeKid?.name);

  const awaitingCount = useMemo(
    () => tasksForActiveKid.filter((t) => t.state === "awaiting").length,
    [tasksForActiveKid],
  );

  const kidId = activeKid?.id;

  /* The star story: a plain earned/spent ledger so a child can see where their
     stars went. Earned rows come from the timestamped activity log, spent rows
     from redeemed coupons — the same real data the parent side reads. */
  const ledger = useMemo<LedgerRow[]>(() => {
    if (!kidId) return [];
    const taskById = new Map(tasksForActiveKid.map((tk) => [tk.id, tk]));
    const earned: LedgerRow[] = activity
      .filter((e) => e.kidId === kidId && (e.type === "verified" || e.type === "bonus"))
      .map((e) => {
        if (e.type === "bonus") {
          return {
            id: e.id,
            kind: "earned" as const,
            amount: e.stars,
            // A bonus reads as a gift from a grown-up, with their note if any.
            label: e.note || t("wallet.bonusFrom", { name: e.by ?? t("wallet.aTreat") }),
            icon: "starTask" as IconName,
            at: new Date(e.at).getTime(),
          };
        }
        const task = e.taskId ? taskById.get(e.taskId) : undefined;
        return {
          id: e.id,
          kind: "earned" as const,
          amount: e.stars,
          label: task ? L(task.title) : t("wallet.choreDone"),
          icon: (task?.icon ?? "starTask") as IconName,
          at: new Date(e.at).getTime(),
        };
      });
    const spent: LedgerRow[] = redemptionsForActiveKid.map((r) => {
      const rw = rewards.find((x) => x.id === r.rewardId);
      return {
        id: "spent-" + r.id,
        kind: "spent" as const,
        amount: rw?.price ?? 0,
        label: rw ? L(rw.title) : t("wallet.aTreat"),
        icon: (rw?.icon ?? "ticket") as IconName,
        at: r.at ? new Date(r.at).getTime() : Date.now(),
      };
    });
    return [...earned, ...spent]
      .filter((row) => !Number.isNaN(row.at))
      .sort((a, b) => b.at - a.at)
      .slice(0, 8);
  }, [kidId, activity, redemptionsForActiveKid, rewards, tasksForActiveKid, L, t]);

  const anySpent = ledger.some((row) => row.kind === "spent");

  if (!activeKid) return null;

  const dayLabel = (ms: number): string => {
    const d = new Date(ms);
    if (d.toDateString() === new Date().toDateString()) return t("wallet.today");
    return d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" });
  };

  // "+½ on the way" text: each awaiting chore is half a star pending.
  const halfWhole = Math.floor(awaitingCount / 2);
  const pendingHalfText = `${halfWhole || ""}${awaitingCount % 2 ? "½" : ""}`;

  const goal = rewards.find((r) => r.id === activeKid.goalId) ?? rewards[0];
  const goalPct = goal ? Math.min(100, Math.round((activeKid.stars / goal.price) * 100)) : 0;
  const goalReady = goal ? activeKid.stars >= goal.price : false;
  const goalLeft = goal ? Math.max(0, goal.price - activeKid.stars) : 0;

  const coupons = redemptionsForActiveKid.map((r) => {
    const rw = rewards.find((x) => x.id === r.rewardId);
    return {
      id: r.id,
      code: r.code,
      icon: rw?.icon ?? "ticket",
      title: rw ? L(rw.title) : "",
      status: r.status,
    };
  });

  return (
    <div className="anim-fadeup" style={{ maxWidth: 600, margin: "0 auto", padding: "10px 16px 8px" }}>
      <h1 style={{ margin: "10px 0 0", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
        {t("wallet.title")}
      </h1>

      {/* Big star count */}
      <div style={{ marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 28, padding: "24px 20px", textAlign: "center", boxShadow: "var(--shadow)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div className="anim-wiggle tara-glow">
            <Star size={88} stroke="var(--marigold-deep)" strokeWidth={0.8} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div className="anim-popin" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 64, lineHeight: 1 }}>
              {activeKid.stars}
            </div>
            <div style={{ fontWeight: 800, color: "var(--ink2)", fontSize: 14 }}>
              {t("wallet.starsToSpend")}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <span style={{ background: "var(--card2)", borderRadius: 999, padding: "6px 13px", fontWeight: 800, fontSize: 13, color: "var(--ink2)" }}>
            {t("wallet.earnedEver", { n: activeKid.lifetime })}
          </span>
          {awaitingCount > 0 && (
            <span className="anim-pulse" style={{ background: "var(--marigold-soft)", borderRadius: 999, padding: "6px 13px", fontWeight: 800, fontSize: 13, color: "var(--warn-strong)" }}>
              {t("wallet.onTheWay", { n: pendingHalfText })}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "2px solid var(--line)" }}>
          <Tara mood="happy" size={30} />
          <span style={{ fontWeight: 800, fontSize: 13, color: "var(--ink2)", textAlign: "left" }}>{quote}</span>
        </div>
      </div>

      {/* Goal card */}
      {goal && (
        <div style={{ marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 26, padding: 18, boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "var(--card2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <Icon name={goal.icon} size={52} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--ink3)" }}>
                {t("wallet.myGoal")}
              </div>
              <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, lineHeight: 1.15 }}>
                {L(goal.title)}
              </div>
            </div>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, color: "var(--ink2)", flexShrink: 0 }}>
              {activeKid.stars}/{goal.price}
            </div>
          </div>
          <div style={{ marginTop: 12, height: 16, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${goalPct}%`, borderRadius: 999, background: "linear-gradient(90deg, var(--marigold), var(--star))", transition: "width .6s cubic-bezier(.22,1,.36,1)" }} />
          </div>
          {goalReady ? (
            <button
              onClick={onGoShop}
              className="chunky"
              style={{ border: "none", cursor: "pointer", marginTop: 12, width: "100%", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, color: "var(--on-marigold)", background: "var(--marigold)", borderRadius: 999, padding: 12, minHeight: 52, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)" }}
            >
              {t("wallet.youMadeIt")}
            </button>
          ) : (
            <div style={{ marginTop: 9, fontWeight: 800, fontSize: 13.5, color: "var(--ink2)", textAlign: "center" }}>
              {t("wallet.toGo", { n: goalLeft })}
            </div>
          )}
        </div>
      )}

      {/* Coupons */}
      {coupons.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19 }}>
            {t("wallet.myCoupons")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 9 }}>
            {coupons.map((cp) => (
              <div key={cp.id} style={{ display: "flex", alignItems: "center", gap: 12, border: "3px dashed var(--marigold)", borderRadius: 20, padding: "12px 14px", background: "var(--marigold-soft)", transform: "rotate(-0.6deg)" }}>
                <Icon name={cp.icon} size={46} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, lineHeight: 1.15 }}>{cp.title}</div>
                  <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700, fontSize: 12, letterSpacing: 2.5, color: "var(--warn-strong)" }}>{cp.code}</div>
                </div>
                {cp.status === "pending" ? (
                  <span className="anim-pulse" style={{ flexShrink: 0, background: "var(--card)", borderRadius: 999, padding: "5px 11px", fontWeight: 800, fontSize: 12, color: "var(--ink2)" }}>
                    {t("wallet.waiting")}
                  </span>
                ) : (
                  <span style={{ flexShrink: 0, background: "var(--good-soft)", borderRadius: 999, padding: "5px 11px", fontWeight: 800, fontSize: 12, color: "var(--good-strong)" }}>
                    {t("wallet.approved")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My star story — where the stars came from and went */}
      {ledger.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19 }}>
            {t("wallet.ledgerTitle")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 9 }}>
            {ledger.map((row) => {
              const earned = row.kind === "earned";
              return (
                <div key={row.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "10px 12px", boxShadow: "var(--shadow-sm)" }}>
                  <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12, background: "var(--card2)", display: "grid", placeItems: "center" }}>
                    <Icon name={row.icon} size={30} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 14.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "var(--ink)" }}>{row.label}</div>
                    <div style={{ fontWeight: 700, fontSize: 11.5, color: "var(--ink3)" }}>{dayLabel(row.at)}</div>
                  </div>
                  <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4, borderRadius: 999, padding: "4px 11px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, background: earned ? "var(--good-soft)" : "var(--card2)", color: earned ? "var(--good-strong)" : "var(--ink2)" }}>
                    {earned ? "+" : "−"}{row.amount} <Star size={14} />
                  </span>
                </div>
              );
            })}
          </div>
          {/* Reinforce the dual-currency lesson the whole model rests on */}
          {anySpent && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, background: "var(--teal-soft)", color: "var(--teal-text)", borderRadius: 14, padding: "9px 12px", fontWeight: 800, fontSize: 12.5, lineHeight: 1.3 }}>
              {t("wallet.gardenSafe")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
