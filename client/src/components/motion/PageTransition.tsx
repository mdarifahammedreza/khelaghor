"use client";

import { motion } from "motion/react";

// Used by app/template.tsx files. A template re-mounts on every navigation,
// so this fade + small slide plays each time a new page opens.
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
