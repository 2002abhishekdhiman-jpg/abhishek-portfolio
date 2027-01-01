"use client";

import { type HTMLAttributes, type PointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import "./glass-card.css";

type Props = HTMLAttributes<HTMLDivElement> & {
  tilt?: number; // max tilt in degrees
  contentClassName?: string; // the card's padding / flex classes
};

export function GlassCard({ children, className = "", contentClassName = "", tilt = 11, ...props }: Props) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 120, damping: 20 });
  const ry = useSpring(0, { stiffness: 120, damping: 20 });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    ry.set((x / r.width - 0.5) * tilt);
    rx.set((0.5 - y / r.height) * tilt * 0.82);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div {...props} className={`glass-slot ${className}`} onPointerMove={move} onPointerLeave={leave}>
      <motion.div
        className="glass-card"
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      >
        <div className={`glass-content ${contentClassName}`}>{children}</div>
      </motion.div>
    </div>
  );
}
