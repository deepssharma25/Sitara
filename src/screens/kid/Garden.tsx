/* KID — Garden: a winding "unlock road" of themed milestones (Indian seasons
   & festivals) earned with LIFETIME stars. A hero shows the focused theme;
   below, a Candy-Crush-style trail shows the whole journey — reached stops are
   lit and tappable to peek, locked stops tease what's next. */
import { useMemo, useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useToast } from "@/app/ToastProvider";
import { useT, useQuote, loc, type LangCode } from "@/i18n";
import { GARDEN_THEMES, currentThemeIndex, gardenProgress, inSeasonTheme, themeInSeason, type GardenTheme } from "@/domain/garden";
import { Glyph, Tara } from "@/icons";
import { useLoc } from "@/components/ui";
import { GardenScene } from "./GardenScene";

const MASCOT = "Tara";

// Trail geometry (fixed-width centered column, phone-friendly).
const TRAIL_W = 340;
const X_LEFT = 92;
const X_RIGHT = 248;
const PAD_TOP = 44;
const GAP = 112;

export function Garden() {
  const { activeKid } = useAppData();
  const { lang } = useSettings();
  const t = useT();
  const L = useLoc();
  const quote = useQuote("garden", activeKid?.name);
  const toast = useToast();
  const [focus, setFocus] = useState<number | null>(null);

  const lifetime = activeKid?.lifetime ?? 0;
  const current = currentThemeIndex(lifetime);
  const prog = useMemo(() => gardenProgress(lifetime), [lifetime]);

  // Festival spotlight: which theme's season is happening right now (if any).
  const season = useMemo(() => inSeasonTheme(), []);
  const seasonIndex = season ? GARDEN_THEMES.indexOf(season) : -1;
  const seasonUnlocked = seasonIndex >= 0 && seasonIndex <= current;

  if (!activeKid) return null;

  const focused = focus ?? current;
  const theme = GARDEN_THEMES[focused];
  const isCurrentFocused = focused === current;

  // Node centers, top (Sprout) → down.
  const points = GARDEN_THEMES.map((_, i) => ({
    x: i % 2 === 0 ? X_LEFT : X_RIGHT,
    y: PAD_TOP + i * GAP,
  }));
  const trailH = PAD_TOP * 2 + (GARDEN_THEMES.length - 1) * GAP;

  const fullPath = pathThrough(points);
  const progPath = pathThrough(points.slice(0, current + 1));

  function tapNode(i: number) {
    if (i <= current) {
      setFocus(i);
    } else {
      const theme = GARDEN_THEMES[i];
      toast(t("garden.lockedToast", { n: theme.at - lifetime, name: L(theme.name) }));
    }
  }

  return (
    <div className="anim-fadeup" style={{ maxWidth: 600, margin: "0 auto", padding: "10px 16px 8px" }}>
      <h1 style={{ margin: "10px 0 0", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 28 }}>
        {t("garden.title")}
      </h1>

      {/* Festival spotlight — a yearly engagement spike when a theme is in season */}
      {season && (
        <button
          onClick={() =>
            seasonUnlocked
              ? setFocus(seasonIndex)
              : toast(t("garden.lockedToast", { n: season.at - lifetime, name: L(season.name) }))
          }
          style={{ marginTop: 12, width: "100%", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left", border: "2px solid var(--marigold)", background: "var(--marigold-soft)", borderRadius: 20, padding: 10 }}
        >
          <span style={{ flexShrink: 0, width: 52, height: 52, borderRadius: 14, overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
            <GardenScene theme={season} size={74} showCompanion={false} rounded={0} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5, color: "var(--warn-strong)", lineHeight: 1.15 }}>
              {t("garden.festivalHere", { name: L(season.name) })}
            </span>
            <span style={{ display: "block", fontWeight: 800, fontSize: 12.5, color: "var(--ink2)", marginTop: 1 }}>
              {seasonUnlocked ? t("garden.festivalVisit") : t("garden.festivalSoon", { n: season.at - lifetime })}
            </span>
          </span>
        </button>
      )}

      {/* Hero: the focused theme's scene */}
      <div style={{ marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 28, padding: 16, boxShadow: "var(--shadow)" }}>
        <div className="tara-glow" style={{ display: "block", animation: "floaty 3.4s ease-in-out infinite", lineHeight: 0 }}>
          <GardenScene theme={theme} size={Math.min(500, TRAIL_W + 128)} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 12 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 24 }}>{L(theme.name)}</span>
              {themeInSeason(theme) && (
                <span style={{ background: "var(--marigold)", color: "var(--on-marigold)", borderRadius: 999, padding: "3px 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 11.5, whiteSpace: "nowrap" }}>
                  {t("garden.inSeason")}
                </span>
              )}
            </div>
            <div style={{ fontWeight: 800, fontSize: 13, color: "var(--ink2)" }}>
              {isCurrentFocused ? t("garden.lifetimeStars", { n: lifetime }) : t("garden.unlockedAt", { n: theme.at })}
            </div>
          </div>
          {!isCurrentFocused && (
            <button onClick={() => setFocus(null)} style={pill()}>
              {t("garden.backToNow")}
            </button>
          )}
        </div>

        {isCurrentFocused &&
          (prog.isMax ? (
            <div style={{ marginTop: 12, background: "var(--marigold-soft)", borderRadius: 16, padding: 12, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5, color: "var(--warn-strong)", textAlign: "center" }}>
              {t("garden.allUnlocked")}
            </div>
          ) : (
            <div style={{ marginTop: 12 }}>
              <div style={{ height: 16, borderRadius: 999, background: "var(--card2)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${prog.pct}%`, borderRadius: 999, background: "linear-gradient(90deg, #6BC17D, var(--teal))", transition: "width .6s cubic-bezier(.22,1,.36,1)" }} />
              </div>
              <div style={{ marginTop: 8, fontWeight: 800, fontSize: 14, color: "var(--ink2)", textAlign: "center" }}>
                {t("garden.untilUnlocks", { n: prog.toNext, name: L(prog.next!.name) })}
              </div>
            </div>
          ))}
      </div>

      {/* The trail — fluid: connector stretches to the container, nodes are
          positioned by percentage so it never overflows a narrow screen. */}
      <div style={{ position: "relative", width: "100%", maxWidth: TRAIL_W, height: trailH, margin: "18px auto 0" }}>
        <svg width="100%" height={trailH} viewBox={`0 0 ${TRAIL_W} ${trailH}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: trailH }} aria-hidden="true">
          <path d={fullPath} stroke="var(--card2)" strokeWidth="10" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={fullPath} stroke="var(--line)" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="1 20" opacity="0.9" vectorEffect="non-scaling-stroke" />
          {current > 0 && <path d={progPath} stroke="var(--marigold)" strokeWidth="10" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </svg>

        {GARDEN_THEMES.map((th, i) => (
          <TrailNode
            key={th.id}
            theme={th}
            xPct={(points[i].x / TRAIL_W) * 100}
            y={points[i].y}
            state={i < current ? "reached" : i === current ? "current" : "locked"}
            focused={i === focused}
            inSeason={themeInSeason(th)}
            lang={lang}
            onTap={() => tapNode(i)}
          />
        ))}
      </div>

      {/* Tara encouragement */}
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: "12px 14px", boxShadow: "var(--shadow-sm)" }}>
        <div style={{ flexShrink: 0, animation: "floaty 3s ease-in-out infinite" }}>
          <Tara mood="happy" size={56} />
        </div>
        <div style={{ fontWeight: 800, fontSize: 14, color: "var(--ink2)" }}>
          “{prog.isMax ? t("garden.allUnlocked") : quote}” — {MASCOT}
        </div>
      </div>
    </div>
  );
}

function TrailNode({
  theme,
  xPct,
  y,
  state,
  focused,
  inSeason,
  lang,
  onTap,
}: {
  theme: GardenTheme;
  xPct: number;
  y: number;
  state: "reached" | "current" | "locked";
  focused: boolean;
  inSeason: boolean;
  lang: LangCode;
  onTap: () => void;
}) {
  const size = state === "current" ? 74 : state === "reached" ? 62 : 56;
  const locked = state === "locked";
  const ringColor = state === "current" ? "var(--marigold)" : locked ? "var(--line)" : theme.accent;
  const label = loc(theme.name, lang);
  // The scene is landscape (300×210); widen it so it covers the round node.
  const sceneW = Math.round((size * 300) / 210);

  return (
    <button
      onClick={onTap}
      aria-label={label}
      style={{
        position: "absolute",
        left: `${xPct}%`,
        top: y,
        transform: "translate(-50%, -50%)",
        width: size,
        height: size,
        borderRadius: "50%",
        border: `${state === "current" ? 4 : 3}px solid ${ringColor}`,
        outline: focused && !locked ? "3px solid var(--focus)" : "none",
        outlineOffset: 2,
        background: "var(--card2)",
        boxShadow: state === "current" ? "0 6px 16px rgba(0,0,0,.16)" : "var(--shadow-sm)",
        cursor: "pointer",
        padding: 0,
        overflow: "visible",
      }}
    >
      {/* Distinct per-theme art (rain / diyas / holi / wheat / snow / stars),
          clipped to the circle. Locked stops show a dimmed teaser of what's
          coming, so a distant milestone feels worth the climb. */}
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden" }}>
        <span
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            width: sceneW,
            transform: "translateX(-50%)",
            lineHeight: 0,
            filter: locked ? "grayscale(0.3) brightness(0.96)" : "none",
            opacity: locked ? 0.85 : 1,
          }}
        >
          <GardenScene theme={theme} size={sceneW} showCompanion={!locked} showMotif rounded={0} />
        </span>
      </span>

      {/* locked → show the star threshold over the teaser */}
      {locked && (
        <span style={{ position: "absolute", left: "50%", bottom: 3, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 2, background: "var(--card)", borderRadius: 999, padding: "1px 7px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 9.5, color: "var(--ink2)", boxShadow: "var(--shadow-sm)" }}>
          <Glyph name="star" size={10} /> {theme.at}
        </span>
      )}

      {/* festival sparkle when this stop's season is happening now */}
      {inSeason && !locked && (
        <span aria-hidden="true" style={{ position: "absolute", top: -6, right: -6, fontSize: 16 }}>🎉</span>
      )}

      {/* name chip */}
      <span
        style={{
          position: "absolute",
          top: size + 3,
          left: "50%",
          transform: "translateX(-50%)",
          whiteSpace: "nowrap",
          fontFamily: "'Baloo 2', cursive",
          fontWeight: 800,
          fontSize: 11,
          color: state === "current" ? "var(--on-marigold)" : locked ? "var(--ink3)" : "var(--ink)",
          background: state === "current" ? "var(--marigold)" : "transparent",
          padding: state === "current" ? "2px 9px" : 0,
          borderRadius: 999,
        }}
      >
        {label}
      </span>
    </button>
  );
}

/** Smooth vertical S-curve through the given node centers. */
function pathThrough(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return pts.length ? `M ${pts[0].x} ${pts[0].y}` : "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1];
    const c = pts[i];
    const my = (p.y + c.y) / 2;
    d += ` C ${p.x} ${my}, ${c.x} ${my}, ${c.x} ${c.y}`;
  }
  return d;
}

function pill(): React.CSSProperties {
  return {
    flexShrink: 0,
    cursor: "pointer",
    border: "2px solid var(--line)",
    borderRadius: 999,
    background: "var(--card2)",
    color: "var(--ink2)",
    fontFamily: "'Baloo 2', cursive",
    fontWeight: 800,
    fontSize: 12.5,
    padding: "7px 12px",
  };
}
