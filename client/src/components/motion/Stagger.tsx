"use client";

import { motion } from "motion/react";

// A list (grid or column) whose items fade up one by one as they scroll into view.
// Each StaggerItem watches the viewport on its own, so a card far down the page animates when
// the user actually reaches it, not when the list first mounts.

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

// `index` is the item's position in its row (0, 1, 2...). It adds a small delay so cards that
// enter the screen together come in one after another.
export function StaggerItem({ children, className, index = 0 }: { children: React.ReactNode; className?: string; index?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.08 }}
    >
      {children}
    </motion.div>
  );
}
