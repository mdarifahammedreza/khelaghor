import { cn } from "@/lib/utils";

// A web texture for dark sections, drawn as plain SVG (no image file, no library).
// The web hangs from the top-right corner (ANCHOR). Straight "spokes" go out at the SPOKE_ANGLES,
// and "rings" join neighbouring spokes at the RINGS distances. Each ring piece is a curve that sags
// a little toward the anchor, which is what makes it look like a web and not a grid.

const ANCHOR = { x: 1200, y: 0 };
const SPOKE_ANGLES = [90, 104, 118, 132, 146, 160, 174, 188];
const RINGS = [90, 190, 300, 420, 550, 690, 840, 1000];
const SPOKE_LENGTH = 1400;
const SAG = 0.9; // 1 = straight line, smaller = deeper sag

function pointAt(angle: number, distance: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: ANCHOR.x + Math.cos(radians) * distance, y: ANCHOR.y + Math.sin(radians) * distance };
}

const fmt = (point: { x: number; y: number }) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;

const SPOKES = SPOKE_ANGLES.map((angle) => `M ${fmt(ANCHOR)} L ${fmt(pointAt(angle, SPOKE_LENGTH))}`);

// One curved piece per ring between every two neighbouring spokes. The curve's control point sits
// on the middle angle, slightly closer to the anchor than the ring, so the thread sags inward.
const THREADS: string[] = [];
for (const distance of RINGS) {
  for (let i = 0; i < SPOKE_ANGLES.length - 1; i++) {
    const start = pointAt(SPOKE_ANGLES[i], distance);
    const end = pointAt(SPOKE_ANGLES[i + 1], distance);
    const control = pointAt((SPOKE_ANGLES[i] + SPOKE_ANGLES[i + 1]) / 2, distance * SAG);
    THREADS.push(`M ${fmt(start)} Q ${fmt(control)} ${fmt(end)}`);
  }
}

// `color` is any CSS colour. Default white; the hero uses the brand red.
// `animated` makes every line draw itself once on load. pathLength={1} lets one dash value
// (stroke-dasharray: 1) fit every line, whatever its real length.
export function WebPattern({
  className,
  color = "white",
  animated = false,
}: {
  className?: string;
  color?: string;
  animated?: boolean;
}) {
  const lineClass = animated ? "animate-draw [stroke-dasharray:1] motion-reduce:animate-none" : undefined;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMaxYMin slice"
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full", className)}
      fill="none"
      stroke={color}
      strokeLinecap="round"
    >
      <g strokeOpacity={0.28} strokeWidth={1.4}>
        {SPOKES.map((path) => (
          <path key={path} d={path} pathLength={1} className={lineClass} />
        ))}
      </g>
      <g strokeOpacity={0.2} strokeWidth={1}>
        {THREADS.map((path) => (
          <path key={path} d={path} pathLength={1} className={lineClass} />
        ))}
      </g>
    </svg>
  );
}
