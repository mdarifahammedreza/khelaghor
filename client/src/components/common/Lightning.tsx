import { cn } from "@/lib/utils";

// A glowing electric bolt for the hero, drawn as plain SVG (no image file, no library).
// Each bolt is a hand-picked zig-zag of points. It is drawn twice: a thick blurred copy for the
// glow, then a thin bright copy on top for the hot core. The whole thing flickers now and then.

const MAIN_BOLT = "1210,-10 1120,70 1150,110 1040,190 1080,230 960,320 1000,350 870,450 900,480 760,610";
const BRANCHES = [
  "1040,190 990,180 950,220 900,215",
  "960,320 1010,390 990,430 1040,500",
  "870,450 820,440 790,480",
];
const ALL_BOLTS = [MAIN_BOLT, ...BRANCHES];

export function Lightning({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full animate-flicker motion-reduce:animate-none",
        className,
      )}
    >
      {/* Glow: wide, blurred, see-through. */}
      <g className="stroke-volt" strokeWidth={14} strokeOpacity={0.45} style={{ filter: "blur(10px)" }}>
        {ALL_BOLTS.map((points) => (
          <polyline key={points} points={points} />
        ))}
      </g>
      {/* Core: thin and almost white, like the hottest part of a spark. */}
      <g className="stroke-sky-100" strokeWidth={2.5}>
        <polyline points={MAIN_BOLT} />
      </g>
      <g className="stroke-volt" strokeWidth={1.5}>
        {BRANCHES.map((points) => (
          <polyline key={points} points={points} />
        ))}
      </g>
    </svg>
  );
}
