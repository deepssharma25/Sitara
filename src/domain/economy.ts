/* Guardrails for the star economy. A privilege can carry a limit ("once a
   week"), and this module answers the one question both the kid's shop and the
   repositories need: has this child used up that privilege for now?

   Pending coupons count against the allowance — the stars are already spent and
   a grown-up simply hasn't signed off yet. Declined redemptions do not, because
   the stars were refunded, so the child gets the chance back. */
import type { LimitPeriod, Redemption, Reward } from "./types";

/** Local start of the current day / week (Mon) / month, in milliseconds. */
export function periodStart(per: LimitPeriod, now = new Date()): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (per === "day") return d.getTime();
  if (per === "week") {
    const back = (d.getDay() + 6) % 7; // Monday-based week
    d.setDate(d.getDate() - back);
    return d.getTime();
  }
  d.setDate(1);
  return d.getTime();
}

export interface LimitState {
  /** How many redemptions of this reward the child has made this period. */
  used: number;
  /** How many are allowed. */
  allowed: number;
  per: LimitPeriod;
  /** True when the allowance is gone and the reward can't be redeemed now. */
  blocked: boolean;
}

/** Where a child stands against a reward's limit. Null when it has no limit. */
export function limitState(
  reward: Reward,
  kidId: string,
  redemptions: Redemption[],
  now = new Date(),
): LimitState | null {
  if (!reward.limit) return null;
  const since = periodStart(reward.limit.per, now);
  const used = redemptions.filter(
    (r) => r.kidId === kidId && r.rewardId === reward.id && new Date(r.at).getTime() >= since,
  ).length;
  return {
    used,
    allowed: reward.limit.count,
    per: reward.limit.per,
    blocked: used >= reward.limit.count,
  };
}
