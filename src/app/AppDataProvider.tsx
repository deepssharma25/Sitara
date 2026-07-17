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
import { repo } from "@/data";
import { TASK_SORT, type Adult, type Localized, type Kid, type Redemption, type Reward, type Task } from "@/domain/types";
import type { DeclineResult, FamilySnapshot, NewRewardInput, NewTaskInput, RedeemResult, VerifyResult } from "@/data";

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
  /** All of one kid's chores, sorted (for parent per-child views). */
  tasksForKid: (id: string) => Task[];
  /** Look up a kid by id (for parent views that span children). */
  kidById: (id: string) => Kid | undefined;
  /** Display name credited when this adult approves ("Shabash from …"). */
  verifierName: string;
  /** Upload proof + move the task to `awaiting`. */
  completeTask: (taskId: string, photo: Blob) => Promise<void>;
  /** Spend stars on a reward; returns the created pending coupon. */
  redeemReward: (rewardId: string) => Promise<RedeemResult>;
  /** Set the active kid's reward goal. */
  setGoal: (rewardId: string) => Promise<void>;
  /** Approve a chore — full star lands. Returns credit + any garden unlock. */
  verifyTask: (taskId: string) => Promise<VerifyResult>;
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
  /** Add a new privilege. */
  createReward: (input: NewRewardInput) => Promise<void>;
  reload: () => Promise<void>;
}

const AppDataContext = createContext<AppDataValue | null>(null);

const sortTasks = (tasks: Task[]) =>
  tasks.slice().sort((a, b) => TASK_SORT[a.state] - TASK_SORT[b.state]);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [snap, setSnap] = useState<FamilySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeKidId, setActiveKidId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await repo.getFamily();
      setSnap(data);
      setActiveKidId((prev) => prev ?? data.kids[0]?.id ?? null);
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

  const adults = snap?.adults ?? [];

  // The name credited on approval: the signed-in parent's, else the email's
  // local part, else a friendly default.
  const verifierName = useMemo(() => {
    const parent = adults.find((a) => a.role === "parent");
    if (parent) return parent.name;
    const local = session?.email?.split("@")[0];
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : "Parent";
  }, [adults, session?.email]);

  const verifyTask = useCallback(
    async (taskId: string) => {
      const result = await repo.verifyTask(taskId, verifierName);
      setSnap((prev) =>
        prev
          ? {
              ...prev,
              kids: prev.kids.map((k) => (k.id === result.kid.id ? result.kid : k)),
              tasks: prev.tasks.map((t) => (t.id === result.task.id ? result.task : t)),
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
      setActiveKid: setActiveKidId,
      tasksForActiveKid,
      rewards,
      redemptionsForActiveKid,
      redemptions: snap?.redemptions ?? [],
      awaitingTasks,
      tasksForKid,
      kidById,
      verifierName,
      completeTask,
      redeemReward,
      setGoal,
      verifyTask,
      redoTask,
      createTask,
      approveRedemption,
      declineRedemption,
      updateRewardPrice,
      createReward,
      reload: load,
    }),
    [loading, error, kids, adults, activeKid, activeId, tasksForActiveKid, rewards, redemptionsForActiveKid, awaitingTasks, tasksForKid, kidById, verifierName, completeTask, redeemReward, setGoal, verifyTask, redoTask, createTask, approveRedemption, declineRedemption, updateRewardPrice, createReward, load],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within <AppDataProvider>");
  return ctx;
}
