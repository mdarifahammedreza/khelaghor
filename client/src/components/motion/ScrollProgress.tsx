"use client";

import { motion, useScroll, useSpring } from "motion/react";

// A thin red-to-blue bar at the very top that fills as you scroll down the page.
// useScroll gives scroll progress from 0 to 1; useSpring smooths it; scaleX stretches the bar.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-linear-to-r from-pop to-volt"
    />
  );
}
