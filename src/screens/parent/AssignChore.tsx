/* PARENT — Assign a chore: a 3-step wizard. ① pick the child → ② choose a
   preset from the library or make a custom one → ③ set frequency + star value.
   Creates a pending chore that lands on the child's Today screen. English-only. */
import { useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useToast } from "@/app/ToastProvider";
import { TASK_LIBRARY, CUSTOM_ICONS, type LibraryTask } from "@/domain/library";
import type { Frequency } from "@/domain/types";
import type { IconName } from "@/icons";
import { Icon } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT, type StringKey } from "@/i18n";

const FREQS: { id: Frequency; key: StringKey }[] = [
  { id: "once", key: "p.freq.once" },
  { id: "daily", key: "p.freq.daily" },
  { id: "weekend", key: "p.freq.weekend" },
];

export function AssignChore({ presetKidId, onDone }: { presetKidId?: string; onDone: () => void }) {
  const t = useT();
  const L = useLoc();
  const { kids, createTask } = useAppData();
  const toast = useToast();

  const [step, setStep] = useState(presetKidId ? 2 : 1);
  const [kidId, setKidId] = useState(presetKidId ?? kids[0]?.id ?? "");
  const [preset, setPreset] = useState<LibraryTask | null>(null);
  const [customName, setCustomName] = useState("");
  const [customIcon, setCustomIcon] = useState<IconName>("starTask");
  const [freq, setFreq] = useState<Frequency>("daily");
  const [stars, setStars] = useState(1);
  const [saving, setSaving] = useState(false);

  const kid = kids.find((k) => k.id === kidId);
  const isCustom = preset === null;

  function pickPreset(p: LibraryTask) {
    setPreset(p);
    setStars(p.stars);
    setStep(3);
  }
  function pickCustom() {
    setPreset(null);
    setStep(3);
  }

  const detailValid = isCustom ? customName.trim().length > 0 : true;

  async function submit() {
    if (!kid || !detailValid) return;
    setSaving(true);
    try {
      await createTask({
        kidId: kid.id,
        icon: isCustom ? customIcon : preset!.icon,
        title: isCustom ? { en: customName.trim(), hi: customName.trim() } : preset!.title,
        stars,
        freq,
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
            {kids.map((k) => (
              <button
                key={k.id}
                onClick={() => {
                  setKidId(k.id);
                  setStep(2);
                }}
                style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", background: "var(--card)", border: `2px solid ${k.id === kidId ? "var(--marigold)" : "var(--line)"}`, borderRadius: 20, padding: 14, textAlign: "left" }}
              >
                <span style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center" }}>
                  <Icon name={k.avatar} size={36} />
                </span>
                <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18 }}>{k.name}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {step === 2 && (
        <Section title={t("p.assign.what", { name: kid?.name ?? t("p.assign.whatThey") })}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 150px), 1fr))", gap: 10 }}>
            {TASK_LIBRARY.map((p) => (
              <button key={p.key} onClick={() => pickPreset(p)} style={libCard}>
                <Icon name={p.icon} size={54} />
                <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5, lineHeight: 1.15, textAlign: "center" }}>{L(p.title)}</div>
              </button>
            ))}
            <button onClick={pickCustom} style={{ ...libCard, border: "2px dashed var(--teal)", background: "var(--teal-soft)", color: "var(--teal-text)" }}>
              <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1 }}>+</div>
              <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5 }}>{t("p.assign.custom")}</div>
            </button>
          </div>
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

          <label style={label}>{t("p.assign.howOften")}</label>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            {FREQS.map((f) => (
              <button key={f.id} onClick={() => setFreq(f.id)} style={segBtn(f.id === freq)}>
                {t(f.key)}
              </button>
            ))}
          </div>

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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="anim-fadeup" style={{ marginTop: 16 }}>
      <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}

function StepDots({ step }: { step: number }) {
  return (
    <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
      {[1, 2, 3].map((n) => (
        <div key={n} style={{ height: 6, flex: 1, borderRadius: 999, background: n <= step ? "var(--marigold)" : "var(--card2)" }} />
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
