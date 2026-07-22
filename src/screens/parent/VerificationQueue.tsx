/* PARENT — Verification queue: the payoff for the kid's completion flow. Each
   card shows the child, exactly when the chore was sent (date + day + time),
   the star value, the proof photo and the chore. Approve → full star lands
   (spendable + lifetime), which can grow the child's garden. A grown-up can
   approve several at once (batch) so an evening catch-up doesn't inflate the
   wait-time metric, and can attach a one-tap word of praise. Ask to redo →
   a friendly note sends it back. English follows the chosen app language. */
import { useEffect, useMemo, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { PRAISE_NOTES, REDO_REASONS, type Localized, type Task } from "@/domain/types";
import { familyWeekCount, minutesWaiting } from "@/domain/insights";
import type { GardenTheme } from "@/domain/garden";
import { Icon, Tara, Burst, Confetti, Glyph } from "@/icons";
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

/** Exact wall-clock stamp for when a chore was sent: "Today, 2:15 pm" or
    "Mon 14 Jul, 6:30 pm". Derived from the real `awaitingSince` timestamp;
    falls back to counting back from the legacy `minutesAgo`. */
function useSentAt() {
  const { lang } = useSettings();
  const t = useT();
  return (task: Task): string | null => {
    const ms = task.awaitingSince
      ? new Date(task.awaitingSince).getTime()
      : task.minutesAgo != null
        ? Date.now() - task.minutesAgo * 60_000
        : null;
    if (ms == null) return null;
    const d = new Date(ms);
    const time = d.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
    const isToday = new Date().toDateString() === d.toDateString();
    const day = isToday
      ? t("p.time.today")
      : d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" });
    return t("p.time.sentAt", { when: `${day}, ${time}` });
  };
}

interface Celebration {
  /** One name for a single approval, or the distinct names in a batch. */
  names: string[];
  count: number;
  stars: number;
  unlockedThemes: GardenTheme[];
}

export function VerificationQueue() {
  const t = useT();
  const { awaitingTasks, activity, kidById, verifierName, verifyTask, redoTask } = useAppData();
  const [redoFor, setRedoFor] = useState<Task | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [batching, setBatching] = useState(false);
  // Praise lives here, not inside the card, so a batch approve carries the
  // praise a grown-up picked per chore instead of silently dropping it.
  const [praiseFor, setPraiseFor] = useState<Record<string, number>>({});
  const [praiseText, setPraiseText] = useState<Record<string, string>>({});

  /** Typed words win over a quick chip; neither is required. Custom text is
      stored English-only — it's whatever the grown-up actually typed. */
  function resolvePraise(taskId: string): Localized | undefined {
    const typed = (praiseText[taskId] ?? "").trim();
    if (typed) return { en: typed };
    const pick = praiseFor[taskId];
    return pick == null ? undefined : PRAISE_NOTES[pick];
  }

  const weekApproved = familyWeekCount(activity);

  // Drop selections whose task has left the queue (approved elsewhere / redone).
  const liveIds = useMemo(() => new Set(awaitingTasks.map((task) => task.id)), [awaitingTasks]);
  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((id) => liveIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [liveIds]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const allSelected = awaitingTasks.length > 0 && selected.size === awaitingTasks.length;

  async function approve(task: Task, praise?: Localized) {
    setBusyId(task.id);
    try {
      const result = await verifyTask(task.id, praise);
      setCelebration({
        names: [result.kid.name],
        count: 1,
        stars: task.stars,
        unlockedThemes: result.unlockedTheme ? [result.unlockedTheme] : [],
      });
    } finally {
      setBusyId(null);
    }
  }

  /** Approve every selected chore in one go — the evening catch-up path. */
  async function approveSelected() {
    const batch = awaitingTasks.filter((task) => selected.has(task.id));
    if (!batch.length) return;
    setBatching(true);
    try {
      const names: string[] = [];
      const unlockedThemes: GardenTheme[] = [];
      let stars = 0;
      for (const task of batch) {
        const result = await verifyTask(task.id, resolvePraise(task.id));
        stars += task.stars;
        if (!names.includes(result.kid.name)) names.push(result.kid.name);
        if (result.unlockedTheme) unlockedThemes.push(result.unlockedTheme);
      }
      setSelected(new Set());
      setCelebration({ names, count: batch.length, stars, unlockedThemes });
    } finally {
      setBatching(false);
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
        {weekApproved > 0 && (
          <span style={{ color: "var(--ink3)" }}> · {t("p.verify.weekApproved", { n: weekApproved })}</span>
        )}
      </p>

      {awaitingTasks.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Batch bar — the highest-value fix: clear the queue in one action */}
          {awaitingTasks.length > 1 && (
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "10px 12px" }}>
              <button
                onClick={() => setSelected(allSelected ? new Set() : new Set(awaitingTasks.map((task) => task.id)))}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, border: "2px solid var(--line)", borderRadius: 12, background: "var(--card2)", color: "var(--ink2)", padding: "7px 12px", minHeight: 40, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5 }}
              >
                <Box on={allSelected} />
                {allSelected ? t("p.verify.clearSel") : t("p.verify.selectAll")}
              </button>
              <div style={{ flex: 1, minWidth: 0 }} />
              {selected.size > 0 && (
                <button
                  onClick={approveSelected}
                  disabled={batching}
                  className="chunky"
                  style={{ cursor: "pointer", border: "none", borderRadius: 14, minHeight: 46, padding: "0 16px", background: "var(--teal)", color: "var(--on-teal)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, ["--btn-deep" as string]: "var(--teal-deep)", boxShadow: "0 4px 0 var(--teal-deep)", opacity: batching ? 0.7 : 1 }}
                >
                  {t("p.verify.approveSelected", { n: selected.size })}
                </button>
              )}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 14, marginTop: 14 }}>
            {awaitingTasks.map((task) => {
              const kid = kidById(task.kidId);
              return (
                <QueueCard
                  key={task.id}
                  task={task}
                  kidName={kid?.name ?? "Kid"}
                  kidAvatar={kid?.avatar ?? "tiger"}
                  busy={busyId === task.id || batching}
                  selectable={awaitingTasks.length > 1}
                  checked={selected.has(task.id)}
                  onToggle={() => toggle(task.id)}
                  praise={praiseFor[task.id] ?? null}
                  onPraise={(i) => {
                    setPraiseFor((prev) => {
                      const next = { ...prev };
                      if (i == null) delete next[task.id];
                      else next[task.id] = i;
                      return next;
                    });
                    // A chip and typed words are alternatives, not a stack.
                    setPraiseText((prev) => ({ ...prev, [task.id]: "" }));
                  }}
                  text={praiseText[task.id] ?? ""}
                  onText={(v) => {
                    setPraiseText((prev) => ({ ...prev, [task.id]: v }));
                    if (v.trim()) {
                      setPraiseFor((prev) => {
                        const next = { ...prev };
                        delete next[task.id];
                        return next;
                      });
                    }
                  }}
                  onApprove={() => approve(task, resolvePraise(task.id))}
                  onRedo={() => setRedoFor(task)}
                />
              );
            })}
          </div>
        </>
      )}

      {redoFor && <RedoDialog onPick={sendRedo} onCancel={() => setRedoFor(null)} />}
      {celebration && <ApproveCelebration celebration={celebration} onClose={() => setCelebration(null)} />}
    </div>
  );
}

/** A chunky checkbox that reads clearly at a glance. */
function Box({ on }: { on: boolean }) {
  return (
    <span style={{ width: 22, height: 22, borderRadius: 7, flexShrink: 0, display: "grid", placeItems: "center", background: on ? "var(--teal)" : "var(--card)", border: `2px solid ${on ? "var(--teal)" : "var(--line)"}`, color: "var(--on-teal)" }}>
      {on && <Glyph name="check" size={14} />}
    </span>
  );
}

function QueueCard({
  task,
  kidName,
  kidAvatar,
  busy,
  selectable,
  checked,
  onToggle,
  praise,
  onPraise,
  text,
  onText,
  onApprove,
  onRedo,
}: {
  task: Task;
  kidName: string;
  kidAvatar: Parameters<typeof Icon>[0]["name"];
  busy: boolean;
  selectable: boolean;
  checked: boolean;
  onToggle: () => void;
  praise: number | null;
  onPraise: (i: number | null) => void;
  text: string;
  onText: (v: string) => void;
  onApprove: () => void;
  onRedo: () => void;
}) {
  const t = useT();
  const L = useLoc();
  const fmtAgo = useFmtAgo();
  const sentAt = useSentAt();
  const waited = minutesWaiting(task);
  const stamp = sentAt(task);

  return (
    <div style={{ background: "var(--card)", border: `2px solid ${checked ? "var(--teal)" : "var(--line)"}`, borderRadius: 24, padding: 14, boxShadow: "var(--shadow-sm)", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* who + when */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {selectable && (
          <button onClick={onToggle} aria-label={`Select ${kidName}'s chore`} aria-pressed={checked} style={{ cursor: "pointer", background: "none", border: "none", padding: 0, display: "grid", placeItems: "center" }}>
            <Box on={checked} />
          </button>
        )}
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={kidAvatar} size={32} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17, lineHeight: 1 }}>{kidName}</div>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: waited > 60 ? "var(--redo)" : "var(--ink3)" }}>{fmtAgo(waited)}</div>
          {/* the exact date + day + time it was sent */}
          {stamp && <div style={{ fontWeight: 700, fontSize: 11, color: "var(--ink3)" }}>{stamp}</div>}
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--star-soft)", borderRadius: 999, padding: "4px 10px", fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
          <Star size={15} /> ×{task.stars}
        </span>
      </div>

      {/* proof photo (real upload) — or an explicit "no evidence" state, so a
          trust-based approval is a conscious choice rather than a mistake */}
      <div style={{ height: 190, borderRadius: 18, background: "var(--photo)", display: "grid", placeItems: "center", overflow: "hidden", position: "relative" }}>
        {task.photoUrl ? (
          <img src={task.photoUrl} alt={`${kidName}'s finished chore`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ display: "grid", placeItems: "center", gap: 6, opacity: 0.75 }}>
            <Icon name={task.icon} size={92} />
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "var(--card)", border: "2px dashed var(--line)", borderRadius: 999, padding: "3px 10px", fontWeight: 800, fontSize: 11.5, color: "var(--ink3)" }}>
              <Glyph name="warn" size={12} /> {t("p.verify.noPhoto")}
            </span>
          </div>
        )}
      </div>

      <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, lineHeight: 1.15 }}>{L(task.title)}</div>

      {/* optional one-tap praise — never blocks the fast approve path */}
      <div>
        <div style={{ fontWeight: 800, fontSize: 11, letterSpacing: 0.6, textTransform: "uppercase", color: "var(--ink3)" }}>{t("p.verify.praiseLabel")}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          {PRAISE_NOTES.map((p, i) => {
            const on = praise === i;
            return (
              <button
                key={i}
                onClick={() => onPraise(on ? null : i)}
                aria-pressed={on}
                style={{ cursor: "pointer", borderRadius: 999, padding: "5px 11px", fontWeight: 800, fontSize: 12, background: on ? "var(--marigold)" : "var(--card2)", color: on ? "var(--on-marigold)" : "var(--ink2)", border: `2px solid ${on ? "var(--marigold)" : "var(--line)"}` }}
              >
                {L(p)}
              </button>
            );
          })}
        </div>
        {/* …or say it in your own words */}
        <input
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder={t("p.verify.praisePlaceholder")}
          maxLength={120}
          aria-label={t("p.verify.praisePlaceholder")}
          style={{ marginTop: 8, width: "100%", minHeight: 42, boxSizing: "border-box", borderRadius: 12, padding: "8px 12px", background: "var(--card2)", color: "var(--ink)", border: `2px solid ${text.trim() ? "var(--marigold)" : "var(--line)"}`, fontFamily: "Nunito, system-ui, sans-serif", fontWeight: 700, fontSize: 13.5 }}
        />
      </div>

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
  const many = celebration.count > 1;
  // Auto-dismiss so the parent can keep clearing the queue.
  useEffect(() => {
    const id = setTimeout(onClose, celebration.unlockedThemes.length ? 3200 : 2200);
    return () => clearTimeout(id);
  }, [celebration, onClose]);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }} onClick={onClose}>
      <Confetti count={many ? 140 : 90} />
      <div className="anim-popin" style={{ position: "relative", background: "var(--card)", borderRadius: 32, padding: "30px 34px", textAlign: "center", boxShadow: "var(--shadow)", maxWidth: "92vw" }}>
        <Burst />
        <div style={{ display: "grid", placeItems: "center" }}>
          <Star size={74} stroke="var(--marigold-deep)" strokeWidth={1} />
        </div>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 30, marginTop: 8 }}>
          {many
            ? t("p.verify.batchDone", { n: celebration.count })
            : t("p.verify.starsFor", { n: celebration.stars, name: celebration.names[0] })}
        </div>
        <div style={{ color: "var(--ink2)", fontWeight: 700, marginTop: 2 }}>
          {many ? t("p.verify.batchStars", { n: celebration.stars }) : t("p.verify.fullStar")}
        </div>
        {celebration.unlockedThemes.map((theme, i) => (
          <div key={i} style={{ marginTop: 12, background: "var(--marigold-soft)", borderRadius: 16, padding: "10px 14px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5, color: "var(--marigold-deep)" }}>
            {t("p.verify.gardenGrew", { name: celebration.names[i] ?? celebration.names[0], theme: L(theme.name) })}
          </div>
        ))}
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
