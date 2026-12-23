"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

// Counts a number up from 0 the first time it scrolls into view (e.g. 0 -> 10 turfs).
// Text values like "24/7" or "-" are shown as they are. Reduced motion shows the final number.
export function CountUp({ value }: { value: number | string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (typeof value !== "number" || !isInView || shouldReduceMotion) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, shouldReduceMotion, value]);

  const display = typeof value === "number" && !shouldReduceMotion ? shown : value;
  return <span ref={ref}>{display}</span>;
}
