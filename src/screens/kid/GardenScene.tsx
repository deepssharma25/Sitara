/* A themed garden scene: sky gradient + ground hill + a per-theme motif
   (rain, diyas, holi splashes, wheat, snow, stars) with the Companion on top.
   Used big in the Garden hero and small (motif off) inside trail nodes. */
import { useId } from "react";
import type { GardenTheme } from "@/domain/garden";
import { Companion } from "@/icons";

interface GardenSceneProps {
  theme: GardenTheme;
  size?: number;
  /** Draw the companion (off for tiny locked nodes). */
  showCompanion?: boolean;
  /** Draw the decorative motif. */
  showMotif?: boolean;
  /** Render a grey, locked silhouette instead of the themed scene. */
  locked?: boolean;
  rounded?: number;
}

const VW = 300;
const VH = 210;

export function GardenScene({
  theme,
  size = 300,
  showCompanion = true,
  showMotif = true,
  locked = false,
  rounded = 26,
}: GardenSceneProps) {
  const gid = useId().replace(/:/g, "");
  const height = Math.round((size * VH) / VW);
  const skyTop = locked ? "#D9D2C6" : theme.sky[0];
  const skyBot = locked ? "#EDE7DC" : theme.sky[1];
  const ground = locked ? "#C7BEAF" : theme.ground;

  return (
    <svg
      width={size}
      height={height}
      viewBox={`0 0 ${VW} ${VH}`}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block", borderRadius: rounded, width: "100%", maxWidth: size, height: "auto" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <clipPath id={`clip-${gid}`}>
          <rect x="0" y="0" width={VW} height={VH} rx={rounded} />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip-${gid})`}>
        <rect x="0" y="0" width={VW} height={VH} fill={`url(#sky-${gid})`} />
        {!locked && showMotif && <Motif theme={theme} />}
        {/* ground hill */}
        <path d={`M0 ${VH} L0 158 Q${VW / 2} 132 ${VW} 158 L${VW} ${VH} Z`} fill={ground} />
        <path d={`M0 160 Q${VW / 2} 134 ${VW} 160`} stroke="rgba(0,0,0,.08)" strokeWidth="2" fill="none" />

        {showCompanion && (
          <g transform={`translate(${VW / 2 - 60} 40)`} opacity={locked ? 0.25 : 1}>
            {locked ? (
              <g transform="translate(60 60)">
                <circle r="34" fill="rgba(0,0,0,.12)" />
              </g>
            ) : (
              <Companion stage={theme.stage} size={120} />
            )}
          </g>
        )}
      </g>
    </svg>
  );
}

function Motif({ theme }: { theme: GardenTheme }) {
  const a = theme.accent;
  switch (theme.motif) {
    case "leaves":
      return (
        <g opacity="0.6">
          {[[40, 40], [250, 55], [70, 90], [230, 100], [150, 30]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="7" ry="3.4" transform={`rotate(${i * 40} ${x} ${y})`} fill={a} />
          ))}
        </g>
      );
    case "rain":
      return (
        <g stroke={a} strokeWidth="2.5" strokeLinecap="round" opacity="0.55">
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 15 + i * 20;
            const y = 20 + (i % 3) * 26;
            return <line key={i} x1={x} y1={y} x2={x - 7} y2={y + 16} />;
          })}
        </g>
      );
    case "diya":
      return (
        <g>
          {[[36, 150], [90, 156], [210, 156], [264, 150]].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="12" ry="5" fill="#8A4B22" />
              <path d={`M${x} ${y - 4} q3 -12 0 -16 q-3 4 0 16`} fill={a} />
              <circle cx={x} cy={y - 12} r="9" fill={a} opacity="0.35" />
            </g>
          ))}
          {[[60, 40], [150, 26], [240, 44], [110, 60], [200, 66]].map(([x, y], i) => (
            <circle key={`s${i}`} cx={x} cy={y} r="1.8" fill="#FFE9A8" />
          ))}
        </g>
      );
    case "holi":
      return (
        <g opacity="0.75">
          {[["#E2557C", 50, 45], ["#3E9C8C", 240, 40], ["#8B7BE8", 90, 80], ["#FFAD33", 210, 90], ["#6BC17D", 150, 35]].map(
            ([c, x, y], i) => (
              <circle key={i} cx={x as number} cy={y as number} r="13" fill={c as string} opacity="0.55" />
            ),
          )}
        </g>
      );
    case "wheat":
      return (
        <g stroke={a} strokeWidth="3" strokeLinecap="round" opacity="0.7">
          {Array.from({ length: 9 }).map((_, i) => {
            const x = 24 + i * 32;
            return <line key={i} x1={x} y1={158} x2={x} y2={120} />;
          })}
        </g>
      );
    case "snow":
      return (
        <g fill="#FFFFFF" opacity="0.9">
          {[[40, 40], [90, 70], [150, 35], [210, 60], [260, 45], [120, 90], [190, 100]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2 + (i % 2)} />
          ))}
          {/* distant peaks */}
          <path d="M-10 158 L60 96 L120 158 Z" fill="#F4F8FC" opacity="0.9" />
          <path d="M120 158 L200 88 L280 158 Z" fill="#EAF1FA" opacity="0.9" />
        </g>
      );
    case "stars":
      return (
        <g fill={a}>
          {[[30, 34], [70, 60], [120, 30], [170, 54], [220, 34], [260, 62], [150, 80], [200, 96], [95, 96]].map(
            ([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.4 : 1.5} />
            ),
          )}
        </g>
      );
    default:
      return null;
  }
}
