import { cn } from "@/lib/utils";

// A "broken glass" texture for dark sections, drawn as plain SVG (no image file, no library).
// Picture a stone hitting a window at IMPACT: crack lines go out at uneven ANGLES, and rings of
// cracks sit at the RINGS distances. Every shard is the 4-sided piece between two crack lines and
// two rings. Each shard gets a slightly different white tint, so the glass catches light unevenly.

const IMPACT = { x: 860, y: 230 };
const ANGLES = [0, 26, 58, 91, 117, 149, 186, 211, 243, 278, 306, 334];
const RINGS = [60, 170, 360, 700, 1300];
const SHARD_OPACITY = [0.02, 0.05, 0.08, 0.12];

// Corner of a shard: crack line `a`, ring `r`. The small fixed wobble keeps the rings from
// looking like perfect circles. It depends only on (a, r), so neighbouring shards share corners.
// The last shard wraps around to crack line 0, hence `% ANGLES.length`.
function corner(a: number, r: number) {
  const line = a % ANGLES.length;
  const wobble = 1 + (((line * 7 + r * 3) % 5) - 2) * 0.07;
  const radians = (ANGLES[line] * Math.PI) / 180;
  const distance = RINGS[r] * wobble;
  const x = IMPACT.x + Math.cos(radians) * distance;
  const y = IMPACT.y + Math.sin(radians) * distance;
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

const SHARDS: { points: string; opacity: number }[] = [];
for (let a = 0; a < ANGLES.length; a++) {
  for (let r = 0; r < RINGS.length - 1; r++) {
    SHARDS.push({
      points: [corner(a, r), corner(a + 1, r), corner(a + 1, r + 1), corner(a, r + 1)].join(" "),
      opacity: SHARD_OPACITY[(a * 3 + r * 5) % SHARD_OPACITY.length],
    });
  }
}

export function BrokenGlass({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full", className)}
    >
      {SHARDS.map((shard, index) => (
        <polygon
          key={index}
          points={shard.points}
          fill="white"
          fillOpacity={shard.opacity}
          stroke="white"
          strokeOpacity={0.22}
          strokeWidth={1}
          strokeLinejoin="round"
        />
      ))}
      {/* Bright spot where the "stone" hit. */}
      <circle cx={IMPACT.x} cy={IMPACT.y} r={6} fill="white" fillOpacity={0.5} />
    </svg>
  );
}
