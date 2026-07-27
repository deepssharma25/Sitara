/* Shared top bar for both shells: the Sitara mark, a DEMO role switcher for
   hopping between the kid and parent views while building, and the
   language / theme / sign-out controls. */
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useRole, type ViewRole } from "@/app/RoleProvider";
import { LANGUAGES } from "@/i18n";
import { Glyph } from "@/icons";
import { KidSwitcher } from "./KidSwitcher";

const ROLES: { role: ViewRole; label: string }[] = [
  { role: "kid", label: "Kid" },
  { role: "parent", label: "Parent" },
];

export function AppTopBar() {
  const { signOut } = useAuth();
  const { isDark, toggleTheme } = useSettings();
  const { role, setRole } = useRole();

  // Quiet, borderless icon buttons so the top-right cluster reads as calm
  // controls rather than three heavy pills competing for attention.
  const iconBtn: React.CSSProperties = {
    border: "none",
    cursor: "pointer",
    minWidth: 44,
    height: 44,
    padding: "0 10px",
    borderRadius: 999,
    background: "transparent",
    color: "var(--ink3)",
    display: "grid",
    placeItems: "center",
    fontFamily: "'Baloo 2', cursive",
    fontWeight: 800,
    fontSize: 13,
  };

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 60, display: "flex", alignItems: "center", gap: 6, padding: "9px 12px", background: "color-mix(in srgb, var(--bg) 84%, transparent)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--line)", minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 32, height: 32, borderRadius: 11, background: "var(--marigold)", display: "grid", placeItems: "center", color: "var(--on-marigold)", boxShadow: "0 2px 0 var(--marigold-deep)", flexShrink: 0 }}>
          <Glyph name="star" size={19} />
        </div>
        {/* Wordmark hides on very narrow phones to keep the bar on one row. */}
        <div className="hide-narrow" style={{ flexDirection: "column", lineHeight: 1 }}>
          <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, letterSpacing: 0.2 }}>Sitara</span>
          <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.2, color: "var(--ink3)", textTransform: "uppercase" }}>demo mode</span>
        </div>
      </div>

      {/* DEMO role switcher — a single-select segmented control */}
      <div role="group" aria-label="View as" style={{ display: "flex", gap: 4, marginLeft: 4, background: "var(--card2)", borderRadius: 999, padding: 3, flexShrink: 0 }}>
        {ROLES.map((r) => {
          const active = role === r.role;
          return (
            <button
              key={r.role}
              onClick={() => setRole(r.role)}
              aria-pressed={active}
              style={{ border: "none", cursor: "pointer", borderRadius: 999, padding: "8px 13px", minHeight: 38, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13, background: active ? "var(--marigold)" : "transparent", color: active ? "var(--on-marigold)" : "var(--ink3)", boxShadow: active ? "0 2px 0 var(--marigold-deep)" : "none" }}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* In kid mode, who's playing — each child enters their own screens */}
      {role === "kid" && <KidSwitcher />}

      <div style={{ flex: 1, minWidth: 0 }} />
      <LanguagePicker buttonStyle={{ ...iconBtn, minWidth: 44, width: 44, padding: 0, flexShrink: 0 }} />
      <button onClick={toggleTheme} style={{ ...iconBtn, minWidth: 44, width: 44, padding: 0, flexShrink: 0 }} aria-label="Toggle dark mode">
        <Glyph name={isDark ? "sun" : "moon"} size={19} />
      </button>
      <button onClick={signOut} style={{ ...iconBtn, minWidth: 44, width: 44, padding: 0, flexShrink: 0 }} aria-label="Sign out">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 4 H7 a2 2 0 0 0 -2 2 v12 a2 2 0 0 0 2 2 h8" />
          <path d="M17 8 l4 4 l-4 4" />
          <path d="M9 12 H21" />
        </svg>
      </button>
    </header>
  );
}

/** Compact language menu — each option is written in its own script, which is
   the whole point: a Kannada speaker should recognise "ಕನ್ನಡ", not "Kannada". */
function LanguagePicker({ buttonStyle }: { buttonStyle: React.CSSProperties }) {
  const { lang, setLang } = useSettings();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: "relative", flexShrink: 0 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={buttonStyle}
        aria-label={`Language: ${current.english}`}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {current.short}
      </button>
      {open && (
        <div
          role="menu"
          className="anim-fadeup"
          style={{ position: "absolute", top: 50, right: 0, zIndex: 70, minWidth: 150, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 16, padding: 6, boxShadow: "var(--shadow)" }}
        >
          {LANGUAGES.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, width: "100%", minHeight: 42, cursor: "pointer", border: "none", borderRadius: 11, padding: "8px 11px", background: active ? "var(--marigold-soft)" : "transparent", color: "var(--ink)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14.5, textAlign: "left" }}
              >
                <span>{l.native}</span>
                {active && <Glyph name="check" size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
