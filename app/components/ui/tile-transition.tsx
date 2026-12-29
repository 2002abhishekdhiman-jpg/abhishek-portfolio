"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

export type TileTransitionHandle = {
  run: (swap: () => void | Promise<void>, options?: { x?: number; y?: number; label?: string }) => Promise<void>;
};

type Props = {
  ref?: Ref<TileTransitionHandle>;
  tiles?: number;
  color?: string;
  labelColor?: string;
  duration?: number;
  className?: string;
};

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";

export function TileTransition({ ref, tiles = 12, color = "#111", labelColor = "#fff", duration = 520, className = "" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const [grid, setGrid] = useState({ cols: tiles, rows: 8 });
  const busy = useRef(false);

  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const size = Math.max(w, h) / tiles;
      setGrid({ cols: Math.ceil(w / size), rows: Math.ceil(h / size) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [tiles]);

  useImperativeHandle(ref, () => ({
    run: async (swap, options = {}) => {
      if (busy.current) return;
      busy.current = true;
      const el = host.current!;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const nodes = [...el.querySelectorAll<HTMLElement>("[data-tile]")];
      const { cols, rows } = grid;
      const ox = options.x ?? window.innerWidth / 2;
      const oy = options.y ?? window.innerHeight / 2;
      const cw = window.innerWidth / cols;
      const ch = window.innerHeight / rows;
      const far = Math.max(...[0, window.innerWidth].flatMap((x) => [0, window.innerHeight].map((y) => Math.hypot(x - ox, y - oy))));
      const delay = (i: number) => {
        const x = (i % cols) * cw + cw / 2;
        const y = Math.floor(i / cols) * ch + ch / 2;
        return (Math.hypot(x - ox, y - oy) / far) * duration * 0.9;
      };
      const play = (forward: boolean) =>
        Promise.all(
          nodes.map((n, i) =>
            n.animate(
              forward
                ? [
                    { scale: 0, borderRadius: "50%" },
                    { scale: 1.06, borderRadius: "0%" },
                  ]
                : [
                    { scale: 1.06, borderRadius: "0%" },
                    { scale: 0, borderRadius: "50%" },
                  ],
              { duration: reduced ? 1 : duration, delay: reduced ? 0 : delay(i), easing: SCENE, fill: "forwards" },
            ).finished,
          ),
        );
      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";
      if (label.current) {
        label.current.textContent = "";
        label.current.getAnimations().forEach((a) => a.cancel());
        label.current.style.opacity = "0";
      }
      await play(true);
      await swap();
      if (label.current && options.label && !reduced) {
        label.current.textContent = options.label;
        await label.current.animate(
          [
            { opacity: 0, transform: "translateY(30%)" },
            { opacity: 1, transform: "none", offset: 0.35 },
            { opacity: 1, transform: "none", offset: 0.7 },
            { opacity: 0, transform: "translateY(-30%)" },
          ],
          { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        ).finished;
      }
      await play(false);
      if (label.current) {
        label.current.textContent = "";
        label.current.style.opacity = "0";
      }
      nodes.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
      el.style.visibility = "hidden";
      el.style.pointerEvents = "";
      busy.current = false;
    },
  }));

  return (
    <div ref={host} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[100] grid ${className}`} style={{ visibility: "hidden", gridTemplateColumns: `repeat(${grid.cols}, 1fr)`, gridTemplateRows: `repeat(${grid.rows}, 1fr)` }}>
      {Array.from({ length: grid.cols * grid.rows }, (_, i) => (
        <div key={i} data-tile className="scale-0" style={{ background: color }} />
      ))}
      <p ref={label} className="absolute inset-0 m-auto h-fit text-center text-[clamp(2.5rem,7vw,6rem)] leading-none font-semibold tracking-[-0.04em] opacity-0" style={{ color: labelColor }} />
    </div>
  );
}

export default TileTransition;
