import type { Transition, Variants, ViewportOptions } from "framer-motion";

/** Calm, fast-out easing used across the site. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const baseTransition: Transition = {
  duration: 0.5,
  ease: EASE_OUT,
};

/** Fade only. Use for text and small elements. */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: EASE_OUT },
  },
};

/** Short upward move with fade. Use for sections and cards. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: baseTransition,
  },
};

/** Parent variants that stagger its children. */
export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

/** Scroll reveal that runs once. Apply with whileInView + viewport. */
export const viewportOnce: ViewportOptions = {
  once: true,
  margin: "0px 0px -80px 0px",
};
