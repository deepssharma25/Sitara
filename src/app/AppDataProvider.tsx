/* Loads the family once the user is signed in and owns the mutations the kid
   views need (right now: completing a chore). Screens read from here so the
   Today list and the completion flow stay in sync. */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useSettings } from "@/app/SettingsProvider";
import { permissionsFor, type AdultRole, type Permissions } from "@/domain/permissions";
import { repo } from "@/data";
import { TASK_SORT, type ActivityEvent, type Adult, type Localized, type Kid, type Redemption, type Reward, type RewardLimit, type Task } from "@/domain/types";
import type { BonusResult, DeclineResult, FamilySnapshot, NewRewardInput, NewTaskInput, RedeemResult, VerifyResult } from "@/data";

interface AppDataValue {
  loading: boolean;
  error: string | null;
  kids: Kid[];
  adults: Adult[];
  activeKid: Kid | null;
  activeKidId: string | null;
  setActiveKid: (id: string) => void;
  tasksForActiveKid: Task[];
  rewards: Reward[];
  redemptionsForActiveKid: Redemption[];
  /** All coupon redemptions across the family (for the parent rewards manager). */
  redemptions: Redemption[];
  /** All chores across the family awaiting adult verification (the parent queue). */
  awaitingTasks: Task[];
  /** Timestamped activity log across the family (drives the weekly view). */
  activity: ActivityEvent[];
  /** All of one kid's chores, sorted (for parent per-child views). */
  tasksForKid: (id: string) => Task[];
  /** Look up a kid by id (for parent views that span children). */
  kidById: (id: string) => Kid | undefined;
  /** Display name credited when this adult approves ("Cheer from …"). */
  verifierName: string;
  /** The adult using the app right now (drives permissions + language). */
  actingAdult: Adult | null;
  /** What that adult is allowed to do. */
  can: Permissions;
  /** Upload proof + move the task to `awaiting`. */
  completeTask: (taskId: string, photo: Blob) => Promise<void>;
  /** Spend stars on a reward; returns the created pending coupon. */
  redeemReward: (rewardId: string) => Promise<RedeemResult>;
  /** Set the active kid's reward goal. */
  setGoal: (rewardId: string) => Promise<void>;
  /** Set or clear a child's optional profile PIN (empty string clears it). */
  setKidPin: (kidId: string, pin: string) => Promise<void>;
  /** Grant a complimentary bonus star (1–3) with an optional word of thanks. */
  grantBonus: (kidId: string, stars: number, byName: string, note?: string) => Promise<BonusResult>;
  /** Approve a chore — full star lands. Optionally attach a word of praise. */
  verifyTask: (taskId: string, praise?: Localized) => Promise<VerifyResult>;
  /** Send a chore back with a friendly note. */
  redoTask: (taskId: string, note: Localized) => Promise<void>;
  /** Assign a new chore to a kid. */
  createTask: (input: NewTaskInput) => Promise<void>;
  /** Approve a pending coupon. */
  approveRedemption: (id: string) => Promise<void>;
  /** Decline a coupon (refunds the kid's stars, removes it). */
  declineRedemption: (id: string) => Promise<DeclineResult>;
  /** Change a reward's price. */
  updateRewardPrice: (rewardId: string, price: number) => Promise<void>;
  /** Set (or clear) how often a privilege may be redeemed. */
  updateRewardLimit: (rewardId: string, limit?: RewardLimit) => Promise<void>;
  /** Add a new privilege. */
  createReward: (input: NewRewardInput) => Promise<void>;
  reload: () => Promise<void>;
}

const AppDataContext = createContext<AppDataValue | null>(null);
const ACTIVE_KID_KEY = "sitara.kid.v1";

const sortTasks = (tasks: Task[]) =>
  tasks.slice().sort((a, b) => TASK_SORT[a.state] - TASK_SORT[b.state]);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [snap, setSnap] = useState<FamilySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // The chosen child persists across reloads, so switching to Diya sticks —
  // she isn't dropped back to "always Aarav" every time the app opens.
  const [activeKidId, setActiveKidId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_KID_KEY);
    } catch {
      return null;
    }
  });

  const setActiveKid = useCallback((id: string) => {
    setActiveKidId(id);
    try {
      localStorage.setItem(ACTIVE_KID_KEY, id);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await repo.getFamily();
      setSnap(data);
      // Keep the stored choice if it still names a real child, else first kid.
      setActiveKidId((prev) => (prev && data.kids.some((k) => k.id === prev) ? prev : data.kids[0]?.id ?? null));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load your family");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const completeTask = useCallback(async (taskId: string, photo: Blob) => {
    const updated = await repo.completeTask(taskId, photo);
    setSnap((prev) =>
      prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? updated : t)) } : prev,
    );
  }, []);

  const kids = snap?.kids ?? [];
  const activeKid = kids.find((k) => k.id === activeKidId) ?? kids[0] ?? null;
  const activeId = activeKid?.id ?? null;

  const redeemReward = useCallback(
    async (rewardId: string) => {
      if (!activeId) throw new Error("No active kid");
      const result = await repo.redeemReward(activeId, rewardId);
      setSnap((prev) =>
        prev
          ? {
              ...prev,
              kids: prev.kids.map((k) => (k.id === result.kid.id ? result.kid : k)),
              redemptions: [...prev.redemptions, result.redemption],
            }
          : prev,
      );
      return result;
    },
    [activeId],
  );

  const setGoal = useCallback(
    async (rewardId: string) => {
      if (!activeId) throw new Error("No active kid");
      const updated = await repo.setGoal(activeId, rewardId);
      setSnap((prev) =>
        prev ? { ...prev, kids: prev.kids.map((k) => (k.id === updated.id ? updated : k)) } : prev,
      );
    },
    [activeId],
  );

  const setKidPin = useCallback(async (kidId: string, pin: string) => {
    const updated = await repo.setKidPin(kidId, pin || null);
    setSnap((prev) =>
      prev ? { ...prev, kids: prev.kids.map((k) => (k.id === updated.id ? updated : k)) } : prev,
    );
  }, []);

  const grantBonus = useCallback(async (kidId: string, stars: number, byName: string, note?: string) => {
    const result = await repo.grantBonus(kidId, stars, byName, note);
    setSnap((prev) =>
      prev
        ? {
            ...prev,
            kids: prev.kids.map((k) => (k.id === result.kid.id ? result.kid : k)),
            activity: [...(prev.activity ?? []), result.event],
          }
        : prev,
    );
    return result;
  }, []);

  const adults = snap?.adults ?? [];
  const { actingAdultId } = useSettings();

  /* Who is using the app: the person picked in Profile, else the first parent.
     Everything role-gated hangs off this one value. */
  const actingAdult = useMemo(
    () => adults.find((a) => a.id === actingAdultId) ?? adults.find((a) => a.role === "parent") ?? null,
    [adults, actingAdultId],
  );
  const can = useMemo(
    () => permissionsFor(actingAdult?.role as AdultRole | undefined),
    [actingAdult],
  );

  // The name credited on approval: whoever is acting, else the email's local
  // part, else a friendly default.
  const verifierName = useMemo(() => {
    if (actingAdult) return actingAdult.name;
    const local = session?.email?.split("@")[0];
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : "Parent";
  }, [actingAdult, session?.email]);

  const verifyTask = useCallback(
    async (taskId: string, praise?: Localized) => {
      const result = await repo.verifyTask(taskId, verifierName, praise);
      setSnap((prev) =>
        prev
          ? {
              ...prev,
              kids: prev.kids.map((k) => (k.id === result.kid.id ? result.kid : k)),
              tasks: prev.tasks.map((t) => (t.id === result.task.id ? result.task : t)),
              activity: [...(prev.activity ?? []), result.event],
            }
          : prev,
      );
      return result;
    },
    [verifierName],
  );

  const redoTask = useCallback(async (taskId: string, note: Localized) => {
    const updated = await repo.redoTask(taskId, note);
    setSnap((prev) =>
      prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? updated : t)) } : prev,
    );
  }, []);

  const createTask = useCallback(async (input: NewTaskInput) => {
    const task = await repo.createTask(input);
    setSnap((prev) => (prev ? { ...prev, tasks: [task, ...prev.tasks] } : prev));
  }, []);

  const approveRedemption = useCallback(async (id: string) => {
    const updated = await repo.approveRedemption(id);
    setSnap((prev) =>
      prev ? { ...prev, redemptions: prev.redemptions.map((r) => (r.id === id ? updated : r)) } : prev,
    );
  }, []);

  const declineRedemption = useCallback(async (id: string) => {
    const result = await repo.declineRedemption(id);
    setSnap((prev) =>
      prev
        ? {
            ...prev,
            kids: prev.kids.map((k) => (k.id === result.kid.id ? result.kid : k)),
            redemptions: prev.redemptions.filter((r) => r.id !== result.removedId),
          }
        : prev,
    );
    return result;
  }, []);

  const updateRewardPrice = useCallback(async (rewardId: string, price: number) => {
    const updated = await repo.updateRewardPrice(rewardId, price);
    setSnap((prev) =>
      prev ? { ...prev, rewards: prev.rewards.map((r) => (r.id === rewardId ? updated : r)) } : prev,
    );
  }, []);

  const updateRewardLimit = useCallback(async (rewardId: string, limit?: RewardLimit) => {
    const updated = await repo.updateRewardLimit(rewardId, limit);
    setSnap((prev) =>
      prev ? { ...prev, rewards: prev.rewards.map((r) => (r.id === rewardId ? updated : r)) } : prev,
    );
  }, []);

  const createReward = useCallback(async (input: NewRewardInput) => {
    const reward = await repo.createReward(input);
    setSnap((prev) => (prev ? { ...prev, rewards: [...prev.rewards, reward] } : prev));
  }, []);

  const kidById = useCallback((id: string) => kids.find((k) => k.id === id), [kids]);
  const tasksForKid = useCallback(
    (id: string) => (snap ? sortTasks(snap.tasks.filter((t) => t.kidId === id)) : []),
    [snap],
  );

  const tasksForActiveKid = useMemo(
    () => (snap && activeKid ? sortTasks(snap.tasks.filter((t) => t.kidId === activeKid.id)) : []),
    [snap, activeKid],
  );
  const rewards = snap?.rewards ?? [];
  const redemptionsForActiveKid = useMemo(
    () => (snap && activeKid ? (snap.redemptions ?? []).filter((r) => r.kidId === activeKid.id) : []),
    [snap, activeKid],
  );
  const awaitingTasks = useMemo(
    () => (snap ? snap.tasks.filter((t) => t.state === "awaiting") : []),
    [snap],
  );

  const value = useMemo(
    () => ({
      loading,
      error,
      kids,
      adults,
      activeKid,
      activeKidId: activeId,
      setActiveKid,
      tasksForActiveKid,
      rewards,
      redemptionsForActiveKid,
      redemptions: snap?.redemptions ?? [],
      awaitingTasks,
      activity: snap?.activity ?? [],
      tasksForKid,
      kidById,
      verifierName,
      actingAdult,
      can,
      completeTask,
      redeemReward,
      setGoal,
      setKidPin,
      grantBonus,
      verifyTask,
      redoTask,
      createTask,
      approveRedemption,
      declineRedemption,
      updateRewardPrice,
      updateRewardLimit,
      createReward,
      reload: load,
    }),
    [loading, error, kids, adults, activeKid, activeId, setActiveKid, tasksForActiveKid, rewards, redemptionsForActiveKid, awaitingTasks, tasksForKid, kidById, verifierName, actingAdult, can, completeTask, redeemReward, setGoal, setKidPin, grantBonus, verifyTask, redoTask, createTask, approveRedemption, declineRedemption, updateRewardPrice, updateRewardLimit, createReward, load],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within <AppDataProvider>");
  return ctx;
}
