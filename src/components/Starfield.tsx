/* Twinkling night-sky overlay — only visible in dark mode (opacity is driven
   by the --stars-op token). Ported from the prototype's starfield. */
import { useMemo } from "react";

const SEEDS: [number, number][] = [
  [6, 12], [16, 28], [24, 8], [34, 18], [45, 6], [55, 14], [64, 24], [74, 9],
  [84, 17], [92, 30], [10, 55], [30, 62], [50, 58], [70, 66], [88, 58],
  [20, 82], [58, 84], [80, 86],
];

export function Starfield() {
  const dots = useMemo(
    () =>
      SEEDS.map(([x, y], i) => ({
        left: `${x}%`,
        top: `${y}%`,
        size: `${2 + (i % 3)}px`,
        dur: `${2.2 + (i % 5) * 0.5}s`,
        delay: `${i * 0.23}s`,
      })),
    [],
  );
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        opacity: "var(--stars-op)",
        transition: "opacity .5s",
      }}
    >
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            borderRadius: "50%",
            background: "#FFE9A8",
            boxShadow: "0 0 9px 2px rgba(255,220,120,.5)",
            animation: `twinkle ${d.dur} ease-in-out ${d.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
