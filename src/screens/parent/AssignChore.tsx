/* PARENT — Assign a chore: a 3-step wizard. ① pick the child → ② choose a
   preset from the library or make a custom one → ③ set frequency + star value.
   Creates a pending chore that lands on the child's Today screen. English-only. */
import { useMemo, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useToast } from "@/app/ToastProvider";
import { TASK_LIBRARY, CUSTOM_ICONS, fitsAge, type LibraryTask } from "@/domain/library";
import { DAY_PRESETS, scheduleDays, type Frequency, type Localized } from "@/domain/types";
import { last7Days } from "@/domain/insights";
import type { IconName } from "@/icons";
import { Icon, Glyph } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT, type StringKey } from "@/i18n";

/** Quick-fill labels reuse the existing frequency wording — but these only
    *set* the day toggles below, so what a preset means stays visible. */
const PRESET_KEY: Record<string, StringKey> = {
  daily: "p.freq.daily",
  schooldays: "p.freq.schooldays",
  weekend: "p.freq.weekend",
};

/** Today as "YYYY-MM-DD" in local time (not UTC — a date input is local). */
function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Mon..Sun labels in the app language, taken from real dates so they're
    correctly localized without hand-maintaining seven keys per language. */
function useWeekdayLabels(): string[] {
  const { lang } = useSettings();
  return useMemo(() => {
    // last7Days() ends today; find the Monday within it to order Mon..Sun.
    const byIndex: string[] = [];
    for (const d of last7Days()) {
      byIndex[(d.getDay() + 6) % 7] = d.toLocaleDateString(lang, { weekday: "short" });
    }
    return byIndex;
  }, [lang]);
}

export function AssignChore({ presetKidId, onDone }: { presetKidId?: string; onDone: () => void }) {
  const t = useT();
  const L = useLoc();
  const { kids, rewards, tasksForKid, createTask } = useAppData();
  const toast = useToast();

  const [step, setStep] = useState(presetKidId ? 2 : 1);
  const [kidId, setKidId] = useState(presetKidId ?? kids[0]?.id ?? "");
  const [preset, setPreset] = useState<LibraryTask | null>(null);
  const [reuse, setReuse] = useState<{ icon: IconName; title: Localized; stars: number } | null>(null);
  const [customName, setCustomName] = useState("");
  const [customIcon, setCustomIcon] = useState<IconName>("starTask");
  const [freq, setFreq] = useState<Frequency>("repeats");
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [onDate, setOnDate] = useState(todayISO());
  const [startsOn, setStartsOn] = useState(todayISO());
  const [endsOn, setEndsOn] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [stars, setStars] = useState(1);
  const [saving, setSaving] = useState(false);

  const kid = kids.find((k) => k.id === kidId);
  const isCustom = preset === null && reuse === null;

  /* Chores this family already invented, so a custom chore is written once and
     reused after that. Derived from existing tasks — no extra storage needed. */
  const ownChores = useMemo(() => {
    const libraryTitles = new Set(TASK_LIBRARY.map((p) => p.title.en));
    const seen = new Map<string, { icon: IconName; title: Localized; stars: number }>();
    for (const k of kids) {
      for (const task of tasksForKid(k.id)) {
        if (libraryTitles.has(task.title.en) || seen.has(task.title.en)) continue;
        seen.set(task.title.en, { icon: task.icon, title: task.title, stars: task.stars });
      }
    }
    return [...seen.values()];
  }, [kids, tasksForKid]);

  function pickPreset(p: LibraryTask) {
    setPreset(p);
    setReuse(null);
    setStars(p.stars);
    setStep(3);
  }
  function pickReuse(c: { icon: IconName; title: Localized; stars: number }) {
    setReuse(c);
    setPreset(null);
    setStars(c.stars);
    setStep(3);
  }
  function pickCustom() {
    setPreset(null);
    setReuse(null);
    setStep(3);
  }

  const daysValid = freq !== "repeats" || days.length > 0;
  const detailValid = (isCustom ? customName.trim().length > 0 : true) && daysValid;

  const weekdays = useWeekdayLabels();

  /* Star-economy guidance: what this chore is worth per week, and how that
     paces against a real reward price — so 1★ vs 3★ is an informed choice. */
  const perWeek = stars * scheduleDays(freq, days).length;
  const paceGoal = rewards.find((r) => r.id === kid?.goalId) ?? rewards[0];
  const paceDays = paceGoal && perWeek > 0 ? Math.max(1, Math.round((paceGoal.price / perWeek) * 7)) : 0;

  /* Read the choices back as one sentence, so there's no doubt about what was
     actually set (the ambiguity the old named presets created). */
  const { lang } = useSettings();
  const prettyTime = remindAt
    ? new Date(`2000-01-01T${remindAt}`).toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" })
    : "";
  const scheduleSummary = (() => {
    let when: string;
    if (freq === "once") {
      if (!onDate) return "";
      when = new Date(onDate + "T00:00").toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
    } else {
      if (!days.length) return "";
      when = days.length === 7 ? t("p.freq.daily") : days.map((d) => weekdays[d]).join(", ");
    }
    return prettyTime ? t("p.assign.summaryAt", { days: when, time: prettyTime }) : when;
  })();

  async function submit() {
    if (!kid || !detailValid) return;
    setSaving(true);
    try {
      await createTask({
        kidId: kid.id,
        icon: isCustom ? customIcon : (preset?.icon ?? reuse!.icon),
        title: isCustom ? { en: customName.trim() } : (preset?.title ?? reuse!.title),
        stars,
        freq,
        days: freq === "repeats" ? days : undefined,
        onDate: freq === "once" ? onDate : undefined,
        startsOn: freq === "repeats" ? startsOn : undefined,
        endsOn: freq === "repeats" && endsOn ? endsOn : undefined,
        remindAt: remindAt || undefined,
      });
      toast(t("p.assign.assigned", { name: kid.name }));
      onDone();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ marginTop: 6, maxWidth: 640 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {step > 1 && !presetKidId && (
          <button onClick={() => setStep((s) => s - 1)} aria-label={t("p.back")} style={backBtn}>‹</button>
        )}
        <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>{t("p.assign.title")}</h1>
      </div>
      <StepDots step={step} />

      {step === 1 && (
        <Section title={t("p.assign.who")}>
          <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12 }}>
            {kids.map((k) => {
              const on = k.id === kidId;
              return (
                <button
                  key={k.id}
                  onClick={() => {
                    setKidId(k.id);
                    setStep(2);
                  }}
                  aria-pressed={on}
                  style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", background: "var(--card)", border: `2px solid ${on ? "var(--marigold)" : "var(--line)"}`, borderRadius: 20, padding: 14, textAlign: "left" }}
                >
                  <span style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center" }}>
                    <Icon name={k.avatar} size={36} />
                  </span>
                  <span style={{ flex: 1, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18 }}>{k.name}</span>
                  {/* Non-colour selected cue (WCAG 1.4.1) */}
                  {on && (
                    <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: "50%", background: "var(--marigold)", color: "var(--on-marigold)", display: "grid", placeItems: "center" }}>
                      <Glyph name="check" size={15} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {step === 2 && (
        <Section title={t("p.assign.what", { name: kid?.name ?? t("p.assign.whatThey") })}>
          {/* Age-fit first — the app already knows every child's age */}
          {kid && (() => {
            const fit = TASK_LIBRARY.filter((p) => fitsAge(p, kid.age));
            const rest = TASK_LIBRARY.filter((p) => !fitsAge(p, kid.age));
            return (
              <>
                {fit.length > 0 && (
                  <>
                    <SubHead>{t("p.assign.suggestedFor", { name: kid.name, n: kid.age })}</SubHead>
                    <Grid>
                      {fit.map((p) => (
                        <PresetCard key={p.key} icon={p.icon} label={L(p.title)} stars={p.stars} onClick={() => pickPreset(p)} />
                      ))}
                    </Grid>
                  </>
                )}
                {ownChores.length > 0 && (
                  <>
                    <SubHead>{t("p.assign.yourChores")}</SubHead>
                    <Grid>
                      {ownChores.map((c, i) => (
                        <PresetCard key={i} icon={c.icon} label={L(c.title)} stars={c.stars} onClick={() => pickReuse(c)} />
                      ))}
                    </Grid>
                  </>
                )}
                {rest.length > 0 && (
                  <>
                    <SubHead>{t("p.assign.allChores")}</SubHead>
                    <Grid>
                      {rest.map((p) => (
                        <PresetCard key={p.key} icon={p.icon} label={L(p.title)} stars={p.stars} onClick={() => pickPreset(p)} />
                      ))}
                    </Grid>
                  </>
                )}
              </>
            );
          })()}
          <Grid>
            <button onClick={pickCustom} style={{ ...libCard, border: "2px dashed var(--teal)", background: "var(--teal-soft)", color: "var(--teal-text)" }}>
              <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>+</div>
              <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5 }}>{t("p.assign.custom")}</div>
            </button>
          </Grid>
        </Section>
      )}

      {step === 3 && (
        <Section title={t("p.assign.details")}>
          {isCustom && (
            <div style={{ marginBottom: 16 }}>
              <label style={label}>{t("p.assign.choreName")}</label>
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t("p.assign.chorePlaceholder")}
                style={input}
              />
              <label style={{ ...label, marginTop: 12 }}>{t("p.assign.pickIcon")}</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {CUSTOM_ICONS.map((ic) => (
                  <button
                    key={ic}
                    onClick={() => setCustomIcon(ic)}
                    aria-label={ic}
                    style={{ width: 52, height: 52, borderRadius: 14, cursor: "pointer", background: "var(--card2)", border: `2px solid ${ic === customIcon ? "var(--marigold)" : "var(--line)"}`, display: "grid", placeItems: "center" }}
                  >
                    <Icon name={ic} size={38} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Two real choices — does it happen once, or does it repeat? */}
          <label style={label}>{t("p.assign.when")}</label>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button onClick={() => setFreq("once")} style={segBtn(freq === "once")}>{t("p.freq.once")}</button>
            <button onClick={() => setFreq("repeats")} style={segBtn(freq === "repeats")}>{t("p.assign.repeats")}</button>
          </div>

          {freq === "once" ? (
            <>
              <label style={{ ...label, marginTop: 16 }}>{t("p.assign.onWhichDay")}</label>
              <input type="date" value={onDate} min={todayISO()} onChange={(e) => setOnDate(e.target.value)} style={{ ...input, fontSize: 15 }} />
            </>
          ) : (
            <>
              {/* Quick-fills only SET the toggles below — nothing is hidden, so
                  "school days" or "weekend" can be corrected for this household. */}
              <label style={{ ...label, marginTop: 16 }}>{t("p.assign.quickPick")}</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                {DAY_PRESETS.map((p) => {
                  const on = p.days.length === days.length && p.days.every((d) => days.includes(d));
                  return (
                    <button
                      key={p.key}
                      onClick={() => setDays(p.days)}
                      style={{ cursor: "pointer", borderRadius: 999, padding: "7px 14px", minHeight: 38, fontWeight: 800, fontSize: 13, background: on ? "var(--marigold-soft)" : "var(--card2)", color: on ? "var(--marigold-deep)" : "var(--ink2)", border: `2px solid ${on ? "var(--marigold)" : "var(--line)"}` }}
                    >
                      {t(PRESET_KEY[p.key])}
                    </button>
                  );
                })}
              </div>

              <label style={{ ...label, marginTop: 14 }}>{t("p.assign.pickDays")}</label>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                {weekdays.map((wd, i) => {
                  const on = days.includes(i);
                  return (
                    <button
                      key={i}
                      onClick={() => setDays((prev) => (prev.includes(i) ? prev.filter((d) => d !== i) : [...prev, i].sort((a, b) => a - b)))}
                      aria-pressed={on}
                      style={{ flex: 1, minWidth: 0, minHeight: 44, cursor: "pointer", borderRadius: 12, border: `2px solid ${on ? "var(--marigold)" : "var(--line)"}`, background: on ? "var(--marigold)" : "var(--card)", color: on ? "var(--on-marigold)" : "var(--ink2)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5, padding: 0 }}
                    >
                      {wd}
                    </button>
                  );
                })}
              </div>
              {!daysValid && (
                <div style={{ marginTop: 6, fontWeight: 800, fontSize: 12, color: "var(--redo-strong)" }}>{t("p.assign.noneSelected")}</div>
              )}

              {/* A run of dates, so a routine can be term-time only */}
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label style={label}>{t("p.assign.runsFrom")}</label>
                  <input type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} style={{ ...input, fontSize: 14 }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label style={label}>{t("p.assign.runsUntil")}</label>
                  <input type="date" value={endsOn} min={startsOn} onChange={(e) => setEndsOn(e.target.value)} style={{ ...input, fontSize: 14 }} />
                </div>
              </div>
            </>
          )}

          {/* One time question, asked the same way for both modes */}
          <label style={{ ...label, marginTop: 16 }}>{t("p.assign.atWhatTime")}</label>
          <input
            type="time"
            value={remindAt}
            onChange={(e) => setRemindAt(e.target.value)}
            style={{ ...input, fontSize: 15 }}
          />

          {/* Plain-language read-back of everything chosen above */}
          {scheduleSummary && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, background: "var(--teal-soft)", color: "var(--teal-text)", borderRadius: 14, padding: "10px 12px", fontWeight: 800, fontSize: 13 }}>
              🗓 {scheduleSummary}
            </div>
          )}

          <label style={{ ...label, marginTop: 16 }}>{t("p.assign.starValue")}</label>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            {[1, 2, 3].map((n) => (
              <button key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} style={{ ...segBtn(n === stars), display: "inline-flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
                {Array.from({ length: n }).map((_, i) => (
                  <Star key={i} size={16} />
                ))}
              </button>
            ))}
          </div>

          {/* Ties the star value to the reward prices, so the economy stays sane */}
          {perWeek > 0 && (
            <div style={{ marginTop: 10, background: "var(--card2)", border: "2px solid var(--line)", borderRadius: 14, padding: "10px 12px" }}>
              <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>
                {t("p.assign.perWeek", { n: perWeek })}
              </div>
              {paceGoal && (
                <div style={{ marginTop: 2, fontWeight: 700, fontSize: 12.5, color: "var(--ink2)" }}>
                  {t("p.assign.goalPace", { goal: L(paceGoal.title), price: paceGoal.price, days: paceDays })}
                </div>
              )}
            </div>
          )}

          <button
            onClick={submit}
            disabled={!detailValid || saving}
            className="chunky"
            style={{ marginTop: 22, width: "100%", minHeight: 54, border: "none", cursor: detailValid ? "pointer" : "default", borderRadius: 16, background: detailValid ? "var(--marigold)" : "var(--card2)", color: detailValid ? "var(--on-marigold)" : "var(--ink3)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: detailValid ? "0 5px 0 var(--marigold-deep)" : "none", opacity: saving ? 0.7 : 1 }}
          >
            {saving ? t("p.assign.submitting") : t("p.assign.submit", { name: kid?.name ?? "" })}
          </button>
        </Section>
      )}
    </div>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return (
    <h3 style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase", color: "var(--ink3)", margin: "14px 0 8px" }}>
      {children}
    </h3>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 150px), 1fr))", gap: 10 }}>
      {children}
    </div>
  );
}

function PresetCard({ icon, label: text, stars, onClick }: { icon: IconName; label: string; stars: number; onClick: () => void }) {
  return (
    <button onClick={onClick} style={libCard}>
      <Icon name={icon} size={54} />
      <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5, lineHeight: 1.15, textAlign: "center" }}>{text}</div>
      <div style={{ display: "flex", gap: 2 }}>
        {Array.from({ length: stars }).map((_, i) => (
          <Star key={i} size={12} />
        ))}
      </div>
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="anim-fadeup" style={{ marginTop: 16 }}>
      <h2 style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, margin: "0 0 12px" }}>{title}</h2>
      {children}
    </div>
  );
}

function StepDots({ step }: { step: number }) {
  const t = useT();
  const label = t("p.assign.stepOf", { n: step, total: 3 });
  return (
    <div
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={3}
      aria-valuenow={step}
      aria-valuetext={label}
      aria-label={label}
      style={{ display: "flex", gap: 6, marginTop: 12 }}
    >
      {[1, 2, 3].map((n) => (
        <div key={n} aria-hidden="true" style={{ height: 6, flex: 1, borderRadius: 999, background: n <= step ? "var(--marigold)" : "var(--card2)" }} />
      ))}
    </div>
  );
}

const backBtn: React.CSSProperties = { width: 36, height: 36, borderRadius: "50%", border: "2px solid var(--line)", background: "var(--card)", color: "var(--ink2)", cursor: "pointer", fontSize: 22, fontWeight: 800, lineHeight: 1 };
const label: React.CSSProperties = { display: "block", fontWeight: 800, fontSize: 13, color: "var(--ink2)" };
const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", marginTop: 6, border: "2px solid var(--line)", borderRadius: 14, background: "var(--card2)", color: "var(--ink)", padding: "12px 14px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, outlineColor: "var(--focus)" };
const libCard: React.CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer", background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "16px 10px", minHeight: 110, justifyContent: "center" };

function segBtn(active: boolean): React.CSSProperties {
  return { flex: 1, minHeight: 46, cursor: "pointer", borderRadius: 14, border: `2px solid ${active ? "var(--marigold)" : "var(--line)"}`, background: active ? "var(--marigold-soft)" : "var(--card)", color: "var(--ink)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14.5 };
}
