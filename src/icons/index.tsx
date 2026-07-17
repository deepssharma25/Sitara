/* Typed facade over the ported Sitara icon library (tara-icons.tsx).
   Gives the rest of the app strongly-typed <Icon>, <Tara>, <Companion>,
   <Glyph> and FX components instead of reaching into the `any` maps. */
import type { ComponentType } from "react";
import { TaraIcons as RawIcons, TaraFX as RawFX } from "./tara-icons";

/** Task, reward and avatar art (96x96 viewBox), e.g. "plate", "tiger". */
export type IconName =
  // task / reward art
  | "plate"
  | "plant"
  | "socks"
  | "bottle"
  | "table"
  | "shoes"
  | "pet"
  | "bag"
  | "diya"
  | "broom"
  | "starTask"
  | "screen"
  | "meal"
  | "kite"
  | "moon"
  | "movie"
  | "ticket"
  // kid avatars
  | "tiger"
  | "peacock"
  | "elephant"
  | "parrot"
  | "monkey"
  | "panda";

export type TaraMood = "happy" | "cheer" | "wait" | "sleep" | "determined";

/** 24x24 stroke UI glyphs used in nav, buttons, chips. */
export type GlyphName =
  | "home"
  | "star"
  | "gift"
  | "leaf"
  | "chart"
  | "sliders"
  | "check"
  | "redo"
  | "plus"
  | "camera"
  | "moon"
  | "sun"
  | "users"
  | "ticket"
  | "flame"
  | "back"
  | "x"
  | "clock"
  | "warn"
  | "globe"
  | "bell";

type SizeProp = { size?: number };

const Icons = RawIcons as Record<string, ComponentType<Record<string, unknown>>>;
const FX = RawFX as {
  Confetti: ComponentType<{ count?: number }>;
  Burst: ComponentType<Record<string, never>>;
  Flame: ComponentType<{ size?: number; still?: boolean }>;
};

/** Render a cartoon task/reward/avatar icon by name. */
export function Icon({ name, size = 62 }: { name: IconName } & SizeProp) {
  const C = Icons[name];
  if (!C) return null;
  return <C size={size} />;
}

/** Tara the Star mascot with a mood. */
export function Tara({ mood = "happy", size = 92 }: { mood?: TaraMood } & SizeProp) {
  const C = Icons.Tara;
  return <C mood={mood} size={size} />;
}

/** Garden companion, stage 0..3. */
export function Companion({ stage = 0, size = 150 }: { stage?: number } & SizeProp) {
  const C = Icons.Companion;
  return <C stage={stage} size={size} />;
}

/** 24x24 UI glyph; inherits currentColor. */
export function Glyph({ name = "star", size = 22 }: { name?: GlyphName } & SizeProp) {
  const C = Icons.Glyph;
  return <C name={name} size={size} />;
}

export const Confetti = FX.Confetti;
export const Burst = FX.Burst;
export const Flame = FX.Flame;
