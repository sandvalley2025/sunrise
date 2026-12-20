"use client";

import { MotionConfig, motion } from "framer-motion";

const ease = [0.2, 0.7, 0.2, 1];

export function MotionRoot({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Appears once when scrolled into view. `index` staggers siblings. */
export function Reveal({ as = "div", index = 0, lift = false, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      data-reveal
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: index * 0.08, ease }}
      whileHover={lift ? { y: -5, transition: { duration: 0.25 } } : undefined}
      {...props}
    >
      {children}
    </Tag>
  );
}

// The hero only moves, never fades, so the largest paint is not held back until JavaScript runs.
export function Rise({ as = "div", delay = 0, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag initial={{ y: 26 }} animate={{ y: 0 }} transition={{ duration: 1, delay, ease }} {...props}>
      {children}
    </Tag>
  );
}

export function Settle({ children, ...props }) {
  return (
    <motion.div initial={{ scale: 1.07 }} animate={{ scale: 1 }} transition={{ duration: 14, ease: "easeOut" }} {...props}>
      {children}
    </motion.div>
  );
}
