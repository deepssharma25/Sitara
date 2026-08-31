/* The kid profile switcher: a "Who's playing?" chooser so each child has their
   own entry into their own screens (not "always Aarav"). Lives in the shared
   top bar while in kid mode. A child with a PIN set is asked for it first, so
   an older sibling's screens stay private. */
import { useEffect, useRef, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import type { Kid } from "@/domain/types";
import { Icon } from "@/icons";
import { useT } from "@/i18n";

const CHOSEN_KEY = "sitara.kidChosen.v1";

export function KidSwitcher() {
  const { kids, activeKid, setActiveKid } = useAppData();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [pinFor, setPinFor] = useState<Kid | null>(null);
  const promptedRef = useRef(false);

  // First kid entry this session, with more than one child → ask who's playing.
  useEffect(() => {
    if (promptedRef.current || kids.length <= 1) return;
    promptedRef.current = true;
    let chosen = false;
    try {
      chosen = sessionStorage.getItem(CHOSEN_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (!chosen) setOpen(true);
  }, [kids.length]);

  if (!activeKid) return null;

  function choose(kid: Kid) {
    if (kid.pin && kid.id !== activeKid?.id) {
      setPinFor(kid);
    } else {
      commit(kid.id);
    }
  }

  function commit(id: string) {
    setActiveKid(id);
    try {
      sessionStorage.setItem(CHOSEN_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
    setPinFor(null);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label={t("kid.switchPlayer")}
        style={{ display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer", border: "2px solid var(--line)", borderRadius: 999, background: "var(--card)", padding: "3px 10px 3px 3px", flexShrink: 0 }}
      >
        <span style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon name={activeKid.avatar} size={22} />
        </span>
        <span className="hide-narrow" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5, color: "var(--ink)" }}>{activeKid.name}</span>
        <span aria-hidden="true" style={{ fontSize: 11, color: "var(--ink3)", lineHeight: 1 }}>▾</span>
      </button>

      {open && !pinFor && (
        <WhoPlaying kids={kids} activeId={activeKid.id} onPick={choose} onClose={() => setOpen(false)} />
      )}
      {pinFor && (
        <PinPad kid={pinFor} onOk={() => commit(pinFor.id)} onCancel={() => setPinFor(null)} />
      )}
    </>
  );
}

function WhoPlaying({ kids, activeId, onPick, onClose }: { kids: Kid[]; activeId: string; onPick: (k: Kid) => void; onClose: () => void }) {
  const t = useT();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 280, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }} onClick={onClose}>
      <div className="anim-popin" onClick={(e) => e.stopPropagation()} style={{ width: "min(440px, 96vw)", background: "var(--card)", borderRadius: 30, padding: "26px 22px", textAlign: "center", boxShadow: "var(--shadow)" }}>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>{t("kid.whoPlaying")}</div>
        <div style={{ fontWeight: 700, fontSize: 13.5, color: "var(--ink2)", marginTop: 4 }}>{t("kid.tapYourFace")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12, marginTop: 20 }}>
          {kids.map((kid) => {
            const active = kid.id === activeId;
            return (
              <button
                key={kid.id}
                onClick={() => onPick(kid)}
                aria-label={kid.name}
                style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, borderRadius: 22, padding: "16px 10px", background: active ? "var(--marigold-soft)" : "var(--card2)", border: `2px solid ${active ? "var(--marigold)" : "var(--line)"}` }}
              >
                <span style={{ width: 74, height: 74, borderRadius: "50%", background: "var(--card)", border: "3px solid var(--marigold)", display: "grid", placeItems: "center" }}>
                  <Icon name={kid.avatar} size={58} />
                </span>
                <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 17 }}>{kid.name}</span>
                {kid.pin && (
                  <span style={{ fontWeight: 800, fontSize: 11, color: "var(--ink3)" }}>{t("kid.locked")}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PinPad({ kid, onOk, onCancel }: { kid: Kid; onOk: () => void; onCancel: () => void }) {
  const t = useT();
  const [entry, setEntry] = useState("");
  const [wrong, setWrong] = useState(false);

  function press(d: string) {
    if (entry.length >= 4) return;
    const next = entry + d;
    setEntry(next);
    setWrong(false);
    if (next.length === 4) {
      if (next === kid.pin) {
        onOk();
      } else {
        setTimeout(() => {
          setWrong(true);
          setEntry("");
        }, 150);
      }
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }} onClick={onCancel}>
      <div className={`anim-popin${wrong ? " anim-wiggle" : ""}`} onClick={(e) => e.stopPropagation()} style={{ width: "min(320px, 94vw)", background: "var(--card)", borderRadius: 28, padding: "24px 22px", textAlign: "center", boxShadow: "var(--shadow)" }}>
        <span style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--card2)", border: "2px solid var(--marigold)", display: "inline-grid", placeItems: "center" }}>
          <Icon name={kid.avatar} size={44} />
        </span>
        <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19, marginTop: 10 }}>{t("kid.enterPin", { name: kid.name })}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 14, minHeight: 18 }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: i < entry.length ? "var(--marigold)" : "var(--card2)", border: "2px solid var(--line)" }} />
          ))}
        </div>
        {wrong && <div style={{ marginTop: 8, fontWeight: 800, fontSize: 13, color: "var(--redo-strong)" }}>{t("kid.wrongPin")}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 16 }}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button key={d} onClick={() => press(d)} style={padBtn}>{d}</button>
          ))}
          <button onClick={onCancel} style={{ ...padBtn, fontSize: 14, color: "var(--ink3)" }}>{t("p.cancel")}</button>
          <button onClick={() => press("0")} style={padBtn}>0</button>
          <button onClick={() => setEntry((e) => e.slice(0, -1))} aria-label="delete" style={padBtn}>⌫</button>
        </div>
      </div>
    </div>
  );
}

const padBtn: React.CSSProperties = {
  minHeight: 52,
  cursor: "pointer",
  borderRadius: 16,
  border: "2px solid var(--line)",
  background: "var(--card2)",
  color: "var(--ink)",
  fontFamily: "'Baloo 2', cursive",
  fontWeight: 800,
  fontSize: 22,
};
