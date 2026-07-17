/* PARENT — Verification queue: the payoff for the kid's completion flow. Each
   card shows the child, how long ago, the star value, the proof photo and the
   chore. Approve → full star lands (spendable + lifetime), which can grow the
   child's garden. Ask to redo → a friendly note sends it back. English-only. */
import { useEffect, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { REDO_REASONS, type Localized, type Task } from "@/domain/types";
import type { GardenTheme } from "@/domain/garden";
import { Icon, Tara, Burst, Confetti } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT } from "@/i18n";

function useFmtAgo() {
  const t = useT();
  return (minutes?: number): string => {
    if (minutes == null || minutes < 1) return t("p.time.justNow");
    if (minutes < 60) return t("p.time.min", { n: minutes });
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? t("p.time.hourMin", { h, m }) : t("p.time.hour", { h });
  };
}

interface Celebration {
  kidName: string;
  stars: number;
  unlockedTheme: GardenTheme | null;
}

export function VerificationQueue() {
  const t = useT();
  const { awaitingTasks, kidById, verifierName, verifyTask, redoTask } = useAppData();
  const [redoFor, setRedoFor] = useState<Task | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function approve(task: Task) {
    setBusyId(task.id);
    try {
      const result = await verifyTask(task.id);
      setCelebration({
        kidName: result.kid.name,
        stars: task.stars,
        unlockedTheme: result.unlockedTheme,
      });
    } finally {
      setBusyId(null);
    }
  }

  async function sendRedo(note: Localized) {
    if (!redoFor) return;
    const id = redoFor.id;
    setRedoFor(null);
    setBusyId(id);
    try {
      await redoTask(id, note);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ marginTop: 10 }}>
      <h1 style={{ margin: "6px 0 0", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>
        {t("p.verify.title")}
      </h1>
      <p style={{ margin: "4px 0 0", fontWeight: 700, color: "var(--ink2)" }}>
        {t("p.verify.approvingAs", { name: verifierName })}
      </p>

      {awaitingTasks.length === 0 ? (
        <EmptyState />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 14, marginTop: 16 }}>
          {awaitingTasks.map((task) => {
            const kid = kidById(task.kidId);
            return (
              <QueueCard
                key={task.id}
                task={task}
                kidName={kid?.name ?? "Kid"}
                kidAvatar={kid?.avatar ?? "tiger"}
                busy={busyId === task.id}
                onApprove={() => approve(task)}
                onRedo={() => setRedoFor(task)}
              />
            );
          })}
        </div>
      )}

      {redoFor && <RedoDialog onPick={sendRedo} onCancel={() => setRedoFor(null)} />}
      {celebration && <ApproveCelebration celebration={celebration} onClose={() => setCelebration(null)} />}
    </div>
  );
}

function QueueCard({
  task,
  kidName,
  kidAvatar,
  busy,
  onApprove,
  onRedo,
}: {
  task: Task;
  kidName: string;
  kidAvatar: Parameters<typeof Icon>[0]["name"];
  busy: boolean;
  onApprove: () => void;
  onRedo: () => void;
}) {
  const t = useT();
  const L = useLoc();
  const fmtAgo = useFmtAgo();
  return (
    <div style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 24, padding: 14, boxShadow: "var(--shadow-sm)", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* who + when */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={kidAvatar} size={32} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, lineHeight: 1 }}>{kidName}</div>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: "var(--ink3)" }}>{fmtAgo(task.minutesAgo)}</div>
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--star-soft)", borderRadius: 999, padding: "4px 10px", fontWeight: 800, fontSize: 14 }}>
          <Star size={15} /> ×{task.stars}
        </span>
      </div>

      {/* proof photo (real upload, or the task icon as a stand-in) */}
      <div style={{ height: 190, borderRadius: 18, background: "var(--photo)", display: "grid", placeItems: "center", overflow: "hidden" }}>
        {task.photoUrl ? (
          <img src={task.photoUrl} alt={`${kidName}'s finished chore`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Icon name={task.icon} size={110} />
        )}
      </div>

      <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, lineHeight: 1.15 }}>{L(task.title)}</div>

      {/* actions */}
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={onRedo}
          disabled={busy}
          style={{ cursor: "pointer", flex: 1, minHeight: 50, borderRadius: 14, border: "2px solid var(--line)", background: "var(--card2)", color: "var(--ink2)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5 }}
        >
          {t("p.verify.redoBtn")}
        </button>
        <button
          onClick={onApprove}
          disabled={busy}
          className="chunky"
          style={{ cursor: "pointer", flex: 1.35, minHeight: 50, border: "none", borderRadius: 14, background: "var(--teal)", color: "var(--on-teal)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, ["--btn-deep" as string]: "var(--teal-deep)", boxShadow: "0 4px 0 var(--teal-deep)", opacity: busy ? 0.7 : 1 }}
        >
          {t("p.approve")}
        </button>
      </div>
    </div>
  );
}

function RedoDialog({ onPick, onCancel }: { onPick: (note: Localized) => void; onCancel: () => void }) {
  const t = useT();
  const L = useLoc();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 260, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }}>
      <div className="anim-popin" style={{ width: "min(420px, 94vw)", background: "var(--card)", borderRadius: 28, padding: "22px 20px", boxShadow: "var(--shadow)" }}>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 22, textAlign: "center" }}>{t("p.verify.redoTitle")}</div>
        <div style={{ fontWeight: 700, fontSize: 14, color: "var(--ink2)", textAlign: "center", marginTop: 4 }}>
          {t("p.verify.redoSub")}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 16 }}>
          {REDO_REASONS.map((r, i) => (
            <button
              key={i}
              onClick={() => onPick(r)}
              style={{ cursor: "pointer", minHeight: 56, border: "2px solid var(--line)", borderRadius: 18, background: "var(--card2)", padding: "10px 16px", textAlign: "left" }}
            >
              <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, color: "var(--ink)" }}>{L(r)}</div>
            </button>
          ))}
        </div>
        <button
          onClick={onCancel}
          style={{ cursor: "pointer", marginTop: 12, width: "100%", minHeight: 48, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, borderRadius: 16, background: "transparent", color: "var(--ink2)", border: "2px solid var(--line)" }}
        >
          {t("p.cancel")}
        </button>
      </div>
    </div>
  );
}

function ApproveCelebration({ celebration, onClose }: { celebration: Celebration; onClose: () => void }) {
  const t = useT();
  const L = useLoc();
  // Auto-dismiss so the parent can keep clearing the queue.
  useEffect(() => {
    const id = setTimeout(onClose, celebration.unlockedTheme ? 3200 : 2200);
    return () => clearTimeout(id);
  }, [celebration, onClose]);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }} onClick={onClose}>
      <Confetti count={90} />
      <div className="anim-popin" style={{ position: "relative", background: "var(--card)", borderRadius: 32, padding: "30px 34px", textAlign: "center", boxShadow: "var(--shadow)", maxWidth: "92vw" }}>
        <Burst />
        <div style={{ display: "grid", placeItems: "center" }}>
          <Star size={74} stroke="var(--marigold-deep)" strokeWidth={1} />
        </div>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 30, marginTop: 8 }}>
          {t("p.verify.starsFor", { n: celebration.stars, name: celebration.kidName })}
        </div>
        <div style={{ color: "var(--ink2)", fontWeight: 700, marginTop: 2 }}>{t("p.verify.fullStar")}</div>
        {celebration.unlockedTheme && (
          <div style={{ marginTop: 12, background: "var(--marigold-soft)", borderRadius: 16, padding: "10px 14px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5, color: "var(--marigold-deep)" }}>
            {t("p.verify.gardenGrew", { name: celebration.kidName, theme: L(celebration.unlockedTheme.name) })}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  const t = useT();
  return (
    <div style={{ textAlign: "center", padding: "60px 16px", marginTop: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 28, boxShadow: "var(--shadow-sm)" }}>
      <div className="tara-glow" style={{ display: "inline-block" }}>
        <Tara mood="sleep" size={120} />
      </div>
      <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 24, marginTop: 10 }}>{t("p.verify.empty")}</div>
      <div style={{ color: "var(--ink2)", fontWeight: 700, marginTop: 6 }}>
        {t("p.verify.emptySub")}
      </div>
    </div>
  );
}
