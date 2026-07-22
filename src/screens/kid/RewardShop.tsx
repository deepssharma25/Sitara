/* KID — Reward Shop, laid out as a "reward lane": privileges sorted cheapest →
   priciest along a rail, with the child's star balance as a marker dividing
   what's in reach now from what's coming up. Rewards stay free choice (any
   affordable one is redeemable) — the lane just makes "how close am I?" vivid.
   Redeem → confirm dialog → coupon celebration (SITA-####).

   Privileges only — stars never buy money things. */
import { useMemo, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useToast } from "@/app/ToastProvider";
import type { Reward } from "@/domain/types";
import { Glyph, Icon, Tara } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { limitState } from "@/domain/economy";
import { daysToAfford, weekStarsForKid } from "@/domain/insights";
import type { LimitPeriod } from "@/domain/types";
import { useT, useQuote } from "@/i18n";

interface CouponState {
  reward: Reward;
  code: string;
}

export function RewardShop() {
  const { activeKid, rewards, redemptionsForActiveKid: redemptions, activity, redeemReward, setGoal } = useAppData();
  const t = useT();
  const quote = useQuote("shop", activeKid?.name);
  const toast = useToast();
  const [confirm, setConfirm] = useState<Reward | null>(null);
  const [coupon, setCoupon] = useState<CouponState | null>(null);
  const [busy, setBusy] = useState(false);

  const sorted = useMemo(() => rewards.slice().sort((a, b) => a.price - b.price), [rewards]);

  if (!activeKid) return null;
  const balance = activeKid.stars;
  const affordableCount = sorted.filter((r) => balance >= r.price).length;
  // Recent earning pace → a gentle "about N days away" projection per reward.
  const weekStars = weekStarsForKid(activeKid.id, activity);

  async function doRedeem() {
    if (!confirm) return;
    setBusy(true);
    try {
      const result = await redeemReward(confirm.id);
      setCoupon({ reward: confirm, code: result.redemption.code });
      setConfirm(null);
    } catch {
      toast(t("shop.notEnough"));
    } finally {
      setBusy(false);
    }
  }

  async function makeGoal(reward: Reward) {
    await setGoal(reward.id);
    toast(t("shop.goalSet"));
  }

  return (
    <div className="anim-fadeup" style={{ maxWidth: 600, margin: "0 auto", padding: "10px 16px 8px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 10 }}>
        <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
          {t("shop.title")}
        </h1>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 999, padding: "8px 14px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, boxShadow: "var(--shadow-sm)" }}>
          <Star size={19} /> {balance}
        </span>
      </div>

      {/* Tara's line of the day */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, background: "var(--marigold-soft)", borderRadius: 18, padding: "10px 14px" }}>
        <span style={{ flexShrink: 0, lineHeight: 0 }}>
          <Tara mood="happy" size={32} />
        </span>
        <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--marigold-deep)", lineHeight: 1.35 }}>{quote}</span>
      </div>

      {/* The lane */}
      <div style={{ position: "relative", marginTop: 16 }}>
        {/* vertical rail */}
        <div style={{ position: "absolute", left: 20, top: 26, bottom: 26, width: 4, background: "var(--card2)", borderRadius: 999 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sorted.map((r, i) => {
            const afford = balance >= r.price;
            // Scarcity guardrail: show it as "used up" rather than letting the
            // tap fail, so the rule is visible before the child commits.
            const lock = limitState(r, activeKid.id, redemptions);
            const showMarker = i === affordableCount && affordableCount < sorted.length;
            return (
              <div key={r.id}>
                {showMarker && <BalanceMarker balance={balance} />}
                <LaneRow
                  reward={r}
                  afford={afford}
                  lockedUntil={lock?.blocked ? lock.per : null}
                  isGoal={activeKid.goalId === r.id}
                  balance={balance}
                  projectDays={afford ? null : daysToAfford(r.price - balance, weekStars)}
                  onGet={() => afford && !lock?.blocked && setConfirm(r)}
                  onGoal={() => makeGoal(r)}
                />
              </div>
            );
          })}
          {affordableCount === sorted.length && <BalanceMarker balance={balance} allDone />}
        </div>
      </div>

      <div style={{ marginTop: 16, textAlign: "center", fontWeight: 800, fontSize: 13, color: "var(--ink3)" }}>
        {t("shop.privilegesOnly")}
      </div>

      {confirm && (
        <ConfirmDialog reward={confirm} busy={busy} onCancel={() => setConfirm(null)} onConfirm={doRedeem} />
      )}
      {coupon && <CouponOverlay coupon={coupon} onClose={() => setCoupon(null)} />}
    </div>
  );
}

function BalanceMarker({ balance, allDone }: { balance: number; allDone?: boolean }) {
  const t = useT();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 4px 0", paddingLeft: 2 }}>
      <div style={{ position: "relative", zIndex: 1, width: 40, display: "grid", placeItems: "center" }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--marigold)", display: "grid", placeItems: "center", boxShadow: "0 3px 0 var(--marigold-deep)" }}>
          <Star size={16} fill="var(--on-marigold)" />
        </div>
      </div>
      <div style={{ flex: 1, height: 2, background: "repeating-linear-gradient(90deg, var(--marigold) 0 8px, transparent 8px 14px)" }} />
      <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5, color: "var(--marigold-deep)", whiteSpace: "nowrap" }}>
        {t(allDone ? "shop.youHaveGrabAny" : "shop.youHave", { n: balance })}
      </span>
    </div>
  );
}

function LaneRow({
  reward,
  afford,
  lockedUntil,
  isGoal,
  balance,
  projectDays,
  onGet,
  onGoal,
}: {
  reward: Reward;
  afford: boolean;
  lockedUntil: LimitPeriod | null;
  isGoal: boolean;
  balance: number;
  projectDays: number | null;
  onGet: () => void;
  onGoal: () => void;
}) {
  const t = useT();
  const L = useLoc();
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: 8 }}>
      {/* rail dot */}
      <div style={{ position: "relative", zIndex: 1, width: 40, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <div
          style={{
            width: afford ? 18 : 14,
            height: afford ? 18 : 14,
            borderRadius: "50%",
            background: afford ? "var(--marigold)" : "var(--card)",
            border: `3px solid ${afford ? "var(--marigold-deep)" : "var(--line)"}`,
          }}
        />
      </div>

      {/* card */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "var(--card)",
          border: `2px solid ${isGoal ? "var(--teal)" : "var(--line)"}`,
          borderRadius: 22,
          padding: "12px 14px",
          boxShadow: "var(--shadow-sm)",
          opacity: lockedUntil ? 0.6 : afford ? 1 : 0.82,
        }}
      >
        {isGoal && (
          <div style={{ position: "absolute", top: -9, left: 14, background: "var(--teal)", color: "var(--on-teal)", borderRadius: 999, padding: "2px 9px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 10.5, whiteSpace: "nowrap" }}>
            {t("shop.myGoalBadge")}
          </div>
        )}
        <div style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 16, background: "var(--card2)", display: "grid", placeItems: "center", filter: lockedUntil ? "grayscale(1)" : afford ? "none" : "grayscale(.35)" }}>
          <Icon name={reward.icon} size={46} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, lineHeight: 1.15 }}>
            {L(reward.title)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--star-soft)", borderRadius: 999, padding: "2px 9px", fontWeight: 800, fontSize: 12.5 }}>
              <Star size={13} /> {reward.price}
            </span>
            <button onClick={onGoal} style={{ cursor: "pointer", background: "transparent", border: "none", padding: 0, fontWeight: 800, fontSize: 12, color: isGoal ? "var(--teal-text)" : "var(--ink3)" }}>
              {isGoal ? t("shop.myGoalToggle") : t("shop.setAsGoal")}
            </button>
          </div>
          {/* Gentle planning nudge: how close, in time, at the child's own pace */}
          {!lockedUntil && projectDays != null && (
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 5, fontWeight: 700, fontSize: 11.5, color: "var(--teal-text)", lineHeight: 1.25 }}>
              {t("shop.daysAtPace", { n: projectDays })}
            </div>
          )}
        </div>
        {lockedUntil ? (
          <span style={{ flexShrink: 0, maxWidth: 120, textAlign: "center", fontWeight: 800, fontSize: 11.5, lineHeight: 1.25, color: "var(--ink3)", background: "var(--card2)", border: "2px dashed var(--line)", borderRadius: 12, padding: "8px 10px" }}>
            {t(lockedUntil === "day" ? "shop.usedUpDay" : lockedUntil === "month" ? "shop.usedUpMonth" : "shop.usedUpWeek")}
          </span>
        ) : afford ? (
          <button onClick={onGet} className="chunky" style={{ flexShrink: 0, border: "none", cursor: "pointer", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, color: "var(--on-marigold)", background: "var(--marigold)", borderRadius: 14, padding: "10px 14px", minHeight: 44, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)" }}>
            {t("shop.getIt")}
          </button>
        ) : (
          <span style={{ flexShrink: 0, textAlign: "center", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5, color: "var(--ink3)", background: "var(--card2)", borderRadius: 12, padding: "8px 10px" }}>
            {t("shop.moreToGo", { n: reward.price - balance })}
          </span>
        )}
      </div>
    </div>
  );
}

function ConfirmDialog({
  reward,
  busy,
  onCancel,
  onConfirm,
}: {
  reward: Reward;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  const L = useLoc();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 250, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }}>
      <div className="anim-popin" style={{ width: "min(380px, 94vw)", background: "var(--card)", borderRadius: 30, padding: "24px 20px", textAlign: "center", boxShadow: "var(--shadow)" }}>
        <Icon name={reward.icon} size={84} />
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 22, marginTop: 8, lineHeight: 1.15 }}>
          {L(reward.title)}
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 8, background: "var(--star-soft)", borderRadius: 999, padding: "5px 13px", fontWeight: 800, fontSize: 15 }}>
          <Star size={16} /> {reward.price} {t("shop.stars")}
        </div>
        <div style={{ fontWeight: 800, fontSize: 14, color: "var(--ink2)", marginTop: 8 }}>
          {t("shop.tradeQ")}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button onClick={onCancel} disabled={busy} style={{ cursor: "pointer", flex: 1, minHeight: 52, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, borderRadius: 16, background: "var(--card2)", color: "var(--ink2)", border: "2px solid var(--line)" }}>
            {t("shop.notYet")}
          </button>
          <button onClick={onConfirm} disabled={busy} className="chunky" style={{ border: "none", cursor: "pointer", flex: 1.4, minHeight: 52, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, borderRadius: 16, background: "var(--marigold)", color: "var(--on-marigold)", ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 4px 0 var(--marigold-deep)", opacity: busy ? 0.7 : 1 }}>
            {busy ? "…" : t("shop.yesRedeem")}
          </button>
        </div>
      </div>
    </div>
  );
}

function CouponOverlay({ coupon, onClose }: { coupon: CouponState; onClose: () => void }) {
  const t = useT();
  const L = useLoc();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }}>
      <div className="anim-popin" style={{ width: "min(420px, 96vw)" }}>
        <div style={{ background: "var(--card)", borderRadius: 30, padding: "24px 22px", textAlign: "center", boxShadow: "var(--shadow)" }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 24 }}>
            {t("shop.couponCreated")}
          </div>
          <div style={{ marginTop: 14, border: "3px dashed var(--marigold)", borderRadius: 20, padding: "18px 14px", background: "var(--marigold-soft)", transform: "rotate(-1.5deg)" }}>
            <Icon name={coupon.reward.icon} size={76} />
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, marginTop: 6 }}>
              {L(coupon.reward.title)}
            </div>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, letterSpacing: 3, color: "var(--marigold-deep)", marginTop: 6 }}>{coupon.code}</div>
          </div>
          <div className="anim-pulse" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 14, background: "var(--card2)", borderRadius: 999, padding: "7px 14px", fontWeight: 800, fontSize: 13.5, color: "var(--ink2)" }}>
            <Glyph name="clock" size={16} />
            {t("shop.waitingApprove")}
          </div>
          <button onClick={onClose} className="chunky" style={{ border: "none", cursor: "pointer", marginTop: 16, width: "100%", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, color: "var(--on-marigold)", background: "var(--marigold)", borderRadius: 999, padding: 13, minHeight: 54, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 5px 0 var(--marigold-deep)" }}>
            {t("shop.gotIt")}
          </button>
        </div>
      </div>
    </div>
  );
}
