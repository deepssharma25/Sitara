/* Local demo repository. Persists the family to localStorage and keeps proof
   photos as in-memory object URLs. This is what powers the app when no Supabase
   project is configured, so the Today screen and completion flow work offline. */
import { seedAdults, seedKids, seedRedemptions, seedRewards, seedTasks } from "@/domain/seed";
import { TASK_SORT, type Localized, type Task } from "@/domain/types";
import { GARDEN_THEMES, currentThemeIndex } from "@/domain/garden";
import type {
  DeclineResult,
  FamilySnapshot,
  NewRewardInput,
  NewTaskInput,
  RedeemResult,
  SitaraRepo,
  VerifyResult,
} from "./repository";

function couponCode(): string {
  return "SITA-" + Math.floor(1000 + Math.random() * 9000);
}

const STORAGE_KEY = "sitara.family.v1";

function freshSnapshot(): FamilySnapshot {
  return {
    kids: seedKids,
    adults: seedAdults,
    tasks: seedTasks,
    rewards: seedRewards,
    redemptions: seedRedemptions,
  };
}

function load(): FamilySnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      // Backfill any fields added since this snapshot was persisted, so an
      // older stored shape can't crash newer code (lightweight migration).
      const parsed = JSON.parse(raw) as Partial<FamilySnapshot>;
      const defaults = freshSnapshot();
      return {
        kids: parsed.kids ?? defaults.kids,
        adults: parsed.adults ?? defaults.adults,
        tasks: parsed.tasks ?? defaults.tasks,
        rewards: parsed.rewards ?? defaults.rewards,
        redemptions: parsed.redemptions ?? defaults.redemptions,
      };
    }
  } catch {
    /* ignore corrupt storage and reseed */
  }
  const fresh = freshSnapshot();
  save(fresh);
  return fresh;
}

function save(snap: FamilySnapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
  } catch {
    /* storage may be unavailable (private mode) — degrade to in-memory */
  }
}

const sortTasks = (tasks: Task[]) =>
  tasks.slice().sort((a, b) => TASK_SORT[a.state] - TASK_SORT[b.state]);

function delay<T>(value: T, ms = 180): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export function createMockRepo(): SitaraRepo {
  return {
    async getFamily() {
      return delay(load());
    },

    async listTasksForKid(kidId) {
      const snap = load();
      return delay(sortTasks(snap.tasks.filter((t) => t.kidId === kidId)));
    },

    async completeTask(taskId, photo) {
      const snap = load();
      const photoUrl = URL.createObjectURL(photo);
      let updated: Task | null = null;
      snap.tasks = snap.tasks.map((t) => {
        if (t.id !== taskId) return t;
        updated = {
          ...t,
          state: "awaiting",
          minutesAgo: 0,
          redoNote: undefined,
          photoUrl,
        };
        return updated;
      });
      save(snap);
      if (!updated) throw new Error(`Task ${taskId} not found`);
      return delay(updated);
    },

    async redeemReward(kidId, rewardId): Promise<RedeemResult> {
      const snap = load();
      const reward = snap.rewards.find((r) => r.id === rewardId);
      const kid = snap.kids.find((k) => k.id === kidId);
      if (!reward || !kid) throw new Error("Reward or kid not found");
      if (kid.stars < reward.price) throw new Error("Not enough stars");

      const updatedKid = { ...kid, stars: kid.stars - reward.price };
      const redemption = {
        id: "r" + Date.now(),
        kidId,
        rewardId,
        status: "pending" as const,
        code: couponCode(),
      };
      snap.kids = snap.kids.map((k) => (k.id === kidId ? updatedKid : k));
      snap.redemptions = [...snap.redemptions, redemption];
      save(snap);
      return delay({ kid: updatedKid, redemption });
    },

    async setGoal(kidId, rewardId) {
      const snap = load();
      const kid = snap.kids.find((k) => k.id === kidId);
      if (!kid) throw new Error("Kid not found");
      const updatedKid = { ...kid, goalId: rewardId };
      snap.kids = snap.kids.map((k) => (k.id === kidId ? updatedKid : k));
      save(snap);
      return delay(updatedKid);
    },

    async verifyTask(taskId, byName): Promise<VerifyResult> {
      const snap = load();
      const task = snap.tasks.find((t) => t.id === taskId);
      if (!task) throw new Error(`Task ${taskId} not found`);
      const kid = snap.kids.find((k) => k.id === task.kidId);
      if (!kid) throw new Error("Kid not found");

      const before = currentThemeIndex(kid.lifetime);
      const newLifetime = kid.lifetime + task.stars;
      const after = currentThemeIndex(newLifetime);
      const unlockedTheme = after > before ? GARDEN_THEMES[after] : null;

      const updatedKid = { ...kid, stars: kid.stars + task.stars, lifetime: newLifetime };
      const updatedTask: Task = { ...task, state: "verified", verifiedBy: byName, redoNote: undefined };
      snap.kids = snap.kids.map((k) => (k.id === kid.id ? updatedKid : k));
      snap.tasks = snap.tasks.map((t) => (t.id === taskId ? updatedTask : t));
      save(snap);
      return delay({ task: updatedTask, kid: updatedKid, unlockedTheme });
    },

    async redoTask(taskId, note: Localized) {
      const snap = load();
      const task = snap.tasks.find((t) => t.id === taskId);
      if (!task) throw new Error(`Task ${taskId} not found`);
      const updatedTask: Task = { ...task, state: "redo", redoNote: note, minutesAgo: undefined };
      snap.tasks = snap.tasks.map((t) => (t.id === taskId ? updatedTask : t));
      save(snap);
      return delay(updatedTask);
    },

    async createTask(input: NewTaskInput) {
      const snap = load();
      const task: Task = {
        id: "t" + Date.now(),
        kidId: input.kidId,
        icon: input.icon,
        title: input.title,
        stars: input.stars,
        freq: input.freq,
        state: "pending",
      };
      snap.tasks = [task, ...snap.tasks];
      save(snap);
      return delay(task);
    },

    async approveRedemption(id) {
      const snap = load();
      const red = snap.redemptions.find((r) => r.id === id);
      if (!red) throw new Error("Redemption not found");
      const updated = { ...red, status: "approved" as const };
      snap.redemptions = snap.redemptions.map((r) => (r.id === id ? updated : r));
      save(snap);
      return delay(updated);
    },

    async declineRedemption(id): Promise<DeclineResult> {
      const snap = load();
      const red = snap.redemptions.find((r) => r.id === id);
      if (!red) throw new Error("Redemption not found");
      const reward = snap.rewards.find((rw) => rw.id === red.rewardId);
      const kid = snap.kids.find((k) => k.id === red.kidId);
      if (!kid) throw new Error("Kid not found");
      const refundedKid = { ...kid, stars: kid.stars + (reward?.price ?? 0) };
      snap.kids = snap.kids.map((k) => (k.id === kid.id ? refundedKid : k));
      snap.redemptions = snap.redemptions.filter((r) => r.id !== id);
      save(snap);
      return delay({ removedId: id, kid: refundedKid });
    },

    async updateRewardPrice(rewardId, price) {
      const snap = load();
      const reward = snap.rewards.find((r) => r.id === rewardId);
      if (!reward) throw new Error("Reward not found");
      const updated = { ...reward, price: Math.max(1, price) };
      snap.rewards = snap.rewards.map((r) => (r.id === rewardId ? updated : r));
      save(snap);
      return delay(updated);
    },

    async createReward(input: NewRewardInput) {
      const snap = load();
      const reward = { id: "rw" + Date.now(), title: input.title, icon: input.icon, price: Math.max(1, input.price) };
      snap.rewards = [...snap.rewards, reward];
      save(snap);
      return delay(reward);
    },
  };
}
