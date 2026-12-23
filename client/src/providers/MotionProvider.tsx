"use client";

import { MotionConfig } from "motion/react";

// reducedMotion="user": if the visitor turned on "reduce motion" in their phone or OS settings,
// Motion skips movement (only opacity changes), so the site stays comfortable for them.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
