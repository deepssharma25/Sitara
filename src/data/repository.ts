/* Data-access contract for the app. Two implementations back it:
   - mockRepo: localStorage-backed, runs with zero setup (demo mode)
   - supabaseRepo: real Postgres + Storage
   The active one is chosen in ./index.ts by whether Supabase is configured. */
import type { ActivityEvent, Adult, Localized, Frequency, Kid, Redemption, Reward, RewardLimit, Task } from "@/domain/types";
import type { GardenTheme } from "@/domain/garden";
import type { IconName } from "@/icons";

export interface FamilySnapshot {
  kids: Kid[];
  adults: Adult[];
  tasks: Task[];
  rewards: Reward[];
  redemptions: Redemption[];
  /** Timestamped log of what happened and when (drives the weekly view). */
  activity: ActivityEvent[];
}

export interface RedeemResult {
  kid: Kid; // with stars deducted
  redemption: Redemption; // the new pending coupon
}

export interface VerifyResult {
  task: Task; // now verified
  kid: Kid; // with stars + lifetime credited, weekMap day marked
  /** The garden theme just unlocked by crossing a lifetime threshold, if any. */
  unlockedTheme: GardenTheme | null;
  /** The timestamped log entry created by this approval. */
  event: ActivityEvent;
}

export interface NewTaskInput {
  kidId: string;
  icon: IconName;
  title: Localized;
  stars: number;
  freq: Frequency;
  days?: number[]; // exact weekdays when freq is `repeats`
  onDate?: string; // "YYYY-MM-DD" for a one-time chore
  startsOn?: string; // "YYYY-MM-DD" first day of a repeating chore
  endsOn?: string; // "YYYY-MM-DD" last day, open-ended if absent
  remindAt?: string; // "HH:MM" routine time, optional
}

export interface NewRewardInput {
  title: Localized;
  icon: IconName;
  price: number;
  limit?: RewardLimit;
}

export interface DeclineResult {
  removedId: string;
  kid: Kid; // with stars refunded
}

export interface BonusResult {
  kid: Kid; // with bonus stars credited (spendable + lifetime)
  event: ActivityEvent; // the timestamped appreciation entry
}

export interface SitaraRepo {
  /** Load everything the kid views need in one round-trip. */
  getFamily(): Promise<FamilySnapshot>;

  /** Today's chores for one kid, already sorted (redo → pending → awaiting → verified). */
  listTasksForKid(kidId: string): Promise<Task[]>;

  /**
   * Complete a chore: upload the proof photo, move the task to `awaiting`
   * (half a star earned instantly; the full star lands on adult verification).
   * Returns the updated task.
   */
  completeTask(taskId: string, photo: Blob): Promise<Task>;

  /**
   * Redeem a reward: deduct its price from the kid's spendable stars and create
   * a `pending` coupon (SITA-####) for an adult to approve. Throws if the kid
   * can't afford it.
   */
  redeemReward(kidId: string, rewardId: string): Promise<RedeemResult>;

  /** Set the kid's chosen reward goal (the one the Wallet progress bar tracks). */
  setGoal(kidId: string, rewardId: string): Promise<Kid>;

  /** Set or clear a child's optional 4-digit profile PIN (null clears it). */
  setKidPin(kidId: string, pin: string | null): Promise<Kid>;

  /**
   * Grant a complimentary bonus star (or a few) as extra appreciation — credits
   * the child's spendable AND lifetime stars and logs a timestamped `bonus`
   * event crediting `byName`, with an optional short note.
   */
  grantBonus(kidId: string, stars: number, byName: string, note?: string): Promise<BonusResult>;

  /**
   * Adult verifies a chore: full star lands — credits the kid's spendable AND
   * lifetime stars, marks the task verified (cheer from `byName`), and reports
   * any garden theme unlocked by crossing a lifetime milestone.
   */
  verifyTask(taskId: string, byName: string, praise?: Localized): Promise<VerifyResult>;

  /** Adult sends a chore back with a friendly note (awaiting → redo). */
  redoTask(taskId: string, note: Localized): Promise<Task>;

  /** Assign a new chore to a kid (starts in `pending`). */
  createTask(input: NewTaskInput): Promise<Task>;

  /** Approve a pending coupon redemption. */
  approveRedemption(id: string): Promise<Redemption>;

  /** Decline a redemption: refund the kid's stars and remove the coupon. */
  declineRedemption(id: string): Promise<DeclineResult>;

  /** Change a reward's star price. */
  updateRewardPrice(rewardId: string, price: number): Promise<Reward>;

  /** Set (or clear) how often a privilege may be redeemed. */
  updateRewardLimit(rewardId: string, limit?: RewardLimit): Promise<Reward>;

  /** Add a new privilege to the reward shop. */
  createReward(input: NewRewardInput): Promise<Reward>;
}
