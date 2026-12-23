"use client";

import { motion } from "motion/react";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  // true: wait until the block scrolls into view (used for home page sections).
  onScroll?: boolean;
};

// Fades a block in while it moves up a little.
export function FadeIn({ children, className, delay = 0, onScroll = false }: Props) {
  const visible = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={onScroll ? undefined : visible}
      whileInView={onScroll ? visible : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
