/* Small shared primitives that encode Sitara's design rules so screens stay
   declarative: bilingual text, the chunky offset-shadow button, the star mark,
   and the night-sky starfield. */
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import type { Localized } from "@/domain/types";
import { useSettings } from "@/app/SettingsProvider";
import { loc } from "@/i18n";

/** Render a piece of localized *data* (a chore title, a reward name) in the
   active language, falling back to English. For UI copy use `useT()` instead. */
export function L({ value }: { value: Localized | undefined }) {
  const { lang } = useSettings();
  return <>{loc(value, lang)}</>;
}

/** Hook form of <L> for when you need the string, not a node. */
export function useLoc() {
  const { lang } = useSettings();
  return (value: Localized | undefined) => loc(value, lang);
}

/* ── The DLS Button ────────────────────────────────────────────────────────
   One button for the whole app. Padding, radius and every interaction state
   (hover / press / focus / disabled) live in .btn-* CSS (see index.css); this
   component just picks the variant + size. Callers may still pass `style` for
   layout (width, margins) but should NOT restyle colour/shadow — pick a variant.

   Variants:
     primary   — the main action (marigold, chunky press)
     teal      — kid-facing primary (teal, chunky press)
     secondary — an alternative action (neutral outline, no fill)
     ghost     — low-emphasis (bare, hover tint)
     danger    — destructive/return (redo outline)
   Sizes: sm / md / lg.  Modifiers: block (full width), pill (rounded). */
export type ButtonVariant = "primary" | "teal" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  pill?: boolean;
  children: ReactNode;
}

export function Button({ variant = "primary", size = "md", block, pill, className, children, ...rest }: ButtonProps) {
  const cls = ["btn", `btn--${variant}`, `btn--${size}`, block && "btn--block", pill && "btn--pill", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button {...rest} className={cls}>
      {children}
    </button>
  );
}

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "marigold" | "teal";
  children: ReactNode;
}

/** Back-compat wrapper — the original primary button, now powered by <Button>
    so it inherits the shared hover/press states. Legacy inline box-shadow is
    dropped (the variant owns the shadow); layout styles pass through. */
export function ChunkyButton({ tone = "marigold", children, style, ...rest }: ChunkyButtonProps) {
  const { boxShadow, ...layoutStyle } = (style ?? {}) as CSSProperties;
  void boxShadow;
  return (
    <Button variant={tone === "teal" ? "teal" : "primary"} style={layoutStyle} {...rest}>
      {children}
    </Button>
  );
}

const STAR_POINTS = "12,2.5 14.9,8.6 21.5,9.4 16.6,14 17.9,20.6 12,17.3 6.1,20.6 7.4,14 2.5,9.4 9.1,8.6";

/** The Sitara five-point star, filled to `fill` (default the star token). */
export function Star({ size = 15, fill = "var(--star)", stroke, strokeWidth }: {
  size?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
      <polygon points={STAR_POINTS} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </svg>
  );
}

/** Half-filled star used for the "½ on the way" affordance. */
export function HalfStar({ size = 34 }: { size?: number }) {
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        <polygon points={STAR_POINTS} fill="var(--card2)" stroke="var(--ink3)" strokeWidth={1.4} />
      </svg>
      <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: "50%", overflow: "hidden" }}>
        <Star size={size} />
      </div>
    </div>
  );
}
