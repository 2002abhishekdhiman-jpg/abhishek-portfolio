"use client";

import { useEffect, useId, useState, type HTMLAttributes, type PointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import "./glass-card.css";

type Props = HTMLAttributes<HTMLDivElement> & {
  tilt?: number;            // max tilt in degrees
  contentClassName?: string; // the card's padding / flex classes
};

export function GlassCard({ children, className = "", contentClassName = "", tilt = 11, ...props }: Props) {
  const reduce = useReducedMotion();
  const id = `glass-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [water, setWater] = useState(false);
  const [hover, setHover] = useState(false);
  const rx = useSpring(0, { stiffness: 120, damping: 20 });
  const ry = useSpring(0, { stiffness: 120, damping: 20 });
  const gx = useSpring(0, { stiffness: 260, damping: 30 });
  const gy = useSpring(0, { stiffness: 260, damping: 30 });

  // SVG backdrop ripple only renders in Chromium; others get the blur.
  useEffect(() => setWater(/Chrome\//.test(navigator.userAgent)), []);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    ry.set((x / r.width - 0.5) * tilt);
    rx.set((0.5 - y / r.height) * tilt * 0.82);
    gx.set(x);
    gy.set(y);
    setHover(true);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    setHover(false);
  };

  return (
    <div {...props} className={`glass-slot ${className}`} onPointerMove={move} onPointerLeave={leave}>
      {water && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves={2} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={46} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation={7} result="b" />
            <feColorMatrix in="b" type="saturate" values="1.45" />
          </filter>
        </svg>
      )}
      <motion.div
        className="glass-card"
        style={{
          rotateX: rx,
          rotateY: ry,
          transformPerspective: 1100,
          ...(water ? { backdropFilter: `url(#${id}) brightness(1.04)` } : {}),
        }}
      >
        <div className="glass-rim" aria-hidden="true"><i /></div>
        <div className="glass-sheen" aria-hidden="true" />
        <motion.div
          className="glass-glare"
          aria-hidden="true"
          style={{ x: gx, y: gy }}
          animate={{ opacity: hover ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        />
        <div className={`glass-content ${contentClassName}`}>{children}</div>
      </motion.div>
    </div>
  );
}
