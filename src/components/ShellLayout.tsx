/* Shared app shell used by BOTH the kid and parent experiences so navigation
   is consistent: a left sidebar on web (>=768px) and a floating bottom nav on
   mobile. The switch is pure CSS (see .shell-* in index.css, driven by the
   --shell/--sbar/--bnav tokens). */
import type { ReactNode } from "react";
import { AppTopBar } from "./AppTopBar";
import { Glyph, type GlyphName } from "@/icons";
import { useT } from "@/i18n";

export interface NavItem {
  id: string;
  glyph: GlyphName;
  /** Visible label (may be a bilingual <T>). */
  label: ReactNode;
  /** Plain-text accessible name. */
  ariaLabel: string;
  badge?: number;
}

interface ShellLayoutProps {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  navAriaLabel: string;
  children: ReactNode;
}

export function ShellLayout({ items, activeId, onSelect, navAriaLabel, children }: ShellLayoutProps) {
  const t = useT();
  return (
    <>
      <a href="#main" className="skip-link">{t("a11y.skipToContent")}</a>
      <AppTopBar />
      <div className="shell-grid">
        <aside className="shell-sidebar" aria-label={navAriaLabel} style={{ flexDirection: "column", gap: 4, padding: "16px 12px" }}>
          {items.map((n) => {
            const active = n.id === activeId;
            return (
              <button
                key={n.id}
                onClick={() => onSelect(n.id)}
                aria-current={active ? "page" : undefined}
                aria-label={n.ariaLabel}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  width: "100%",
                  border: "none",
                  cursor: "pointer",
                  borderRadius: 14,
                  padding: "12px 14px",
                  fontFamily: "'Baloo 2', cursive",
                  fontWeight: 800,
                  fontSize: 15.5,
                  textAlign: "left",
                  background: active ? "var(--marigold)" : "transparent",
                  color: active ? "var(--on-marigold)" : "var(--ink2)",
                  boxShadow: active ? "0 3px 0 var(--marigold-deep)" : "none",
                }}
              >
                <Glyph name={n.glyph} size={21} />
                <span style={{ flex: 1 }}>{n.label}</span>
                {n.badge ? <NavBadge count={n.badge} active={active} /> : null}
              </button>
            );
          })}
        </aside>

        <main id="main" tabIndex={-1} className="shell-main">{children}</main>
      </div>

      {/* Mobile floating bottom nav. Items flex-shrink so 4–6 tabs fit any
          phone width without an internal scroll. */}
      <nav
        className="shell-bottomnav"
        aria-label={navAriaLabel}
        style={{ position: "fixed", bottom: 14, left: "50%", transform: "translateX(-50%)", zIndex: 50, width: "calc(100vw - 20px)", maxWidth: 460, gap: 4, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 999, padding: "7px 8px", boxShadow: "var(--shadow)" }}
      >
        {items.map((n) => {
          const active = n.id === activeId;
          return (
            <button
              key={n.id}
              onClick={() => onSelect(n.id)}
              aria-label={n.ariaLabel}
              aria-current={active ? "page" : undefined}
              style={{ position: "relative", border: "none", cursor: "pointer", flex: 1, minWidth: 0, minHeight: 56, borderRadius: 999, background: active ? "var(--marigold)" : "transparent", color: active ? "var(--on-marigold)" : "var(--ink3)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "0 2px" }}
            >
              <Glyph name={n.glyph} size={21} />
              <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700, fontSize: 10, lineHeight: 1, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.label}</span>
              {n.badge ? (
                <span style={{ position: "absolute", top: 2, right: 6, minWidth: 15, height: 15, padding: "0 3px", borderRadius: 999, background: "var(--redo)", color: "var(--on-redo)", fontSize: 9.5, fontWeight: 800, display: "grid", placeItems: "center" }}>
                  {n.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
}

function NavBadge({ count, active }: { count: number; active: boolean }) {
  return (
    <span style={{ minWidth: 22, height: 22, padding: "0 6px", borderRadius: 999, background: active ? "var(--on-marigold)" : "var(--marigold)", color: active ? "var(--marigold)" : "var(--on-marigold)", fontSize: 12.5, fontWeight: 800, display: "grid", placeItems: "center" }}>
      {count}
    </span>
  );
}
