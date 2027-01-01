"use client";

/**
 * CardSphere — an interactive field of flat cards on a transparent sphere.
 * Drag / flick / scroll (or arrow keys) to turn it; it coasts and settles one big
 * "hero" card at the front. Fills its container; sized from u = min(width, 0.8·height).
 *
 * Adapted from "Cue Foundations · Interactive Card Sphere" (cue200) to show
 * tech logos inside every card and to follow the app's light/dark theme.
 *
 * React 19+, no other dependencies.
 * The animation writes styles straight to DOM nodes in one requestAnimationFrame loop.
 */
import { useEffect, useRef, type CSSProperties } from "react";

export type CardSphereLogo = {
  /** Text shown on the card. */
  label: string;
  /** CSS colour, or "fg" to use the current theme foreground colour. */
  color?: string;
  /** Raw SVG markup for the logo. */
  svg: string;
};

export type CardSphereProps = {
  logos: CardSphereLogo[];
  /** theme; double-click or T toggles it when allowThemeToggle is true */
  theme?: "light" | "dark";
  allowThemeToggle?: boolean;
  onThemeChange?: (theme: "light" | "dark") => void;
  /** called when a hero card settles at the front */
  onSettle?: (hero: number) => void;
  className?: string;
  style?: CSSProperties;
};

/* ---------- maths ---------- */
type Vec = { x: number; y: number; z: number };
type Quat = [number, number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bez = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  let t = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
    const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
    if (Math.abs(d) < 1e-6) break;
    t = clamp(t - cx / d);
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
};
const SETTLE = bez(0.25, 0.75, 0.2, 1); // fast start, long glide
const V = (x: number, y: number, z: number): Vec => ({ x, y, z });
const norm = (a: Vec) => {
  const n = Math.hypot(a.x, a.y, a.z) || 1;
  return V(a.x / n, a.y / n, a.z / n);
};
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec, b: Vec) =>
  V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const qmul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
const qaxis = (axis: Vec, ang: number): Quat => {
  const s = Math.sin(ang / 2);
  const a = norm(axis);
  return [Math.cos(ang / 2), a.x * s, a.y * s, a.z * s];
};
const qnorm = (q: Quat): Quat => {
  const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
const qrot = (q: Quat, v: Vec): Vec => {
  const [w, x, y, z] = q;
  const ix = w * v.x + y * v.z - z * v.y;
  const iy = w * v.y + z * v.x - x * v.z;
  const iz = w * v.z + x * v.y - y * v.x;
  const iw = -x * v.x - y * v.y - z * v.z;
  return V(
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x,
  );
};
const qslerp = (a: Quat, b: Quat, t: number): Quat => {
  let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (c < 0) {
    b = [-b[0], -b[1], -b[2], -b[3]];
    c = -c;
  }
  if (c > 0.9995) {
    return qnorm([
      lerp(a[0], b[0], t),
      lerp(a[1], b[1], t),
      lerp(a[2], b[2], t),
      lerp(a[3], b[3], t),
    ]);
  }
  const th = Math.acos(c);
  const s = Math.sin(th);
  const ka = Math.sin((1 - t) * th) / s;
  const kb = Math.sin(t * th) / s;
  return [
    a[0] * ka + b[0] * kb,
    a[1] * ka + b[1] * kb,
    a[2] * ka + b[2] * kb,
    a[3] * ka + b[3] * kb,
  ];
};
const qbetween = (from: Vec, to: Vec): Quat => {
  const c = clamp(dot(from, to), -1, 1);
  if (c > 0.99999) return [1, 0, 0, 0];
  return qaxis(c < -0.99999 ? V(0, 1, 0) : cross(from, to), Math.acos(c));
};
const fib = (n: number, i: number, off = 0) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const t = Math.PI * (3 - Math.sqrt(5)) * i + off;
  return V(Math.cos(t) * r, y, Math.sin(t) * r);
};

/* ---------- cards ---------- */
type Card = {
  w: number;
  h: number;
  rz: number;
  p: Vec;
  hero?: boolean;
  elevated?: boolean;
  label: string;
  color: string;
  svg: string;
  el?: HTMLDivElement;
  hv?: number;
};

const HERO_COUNT = 8;
const SMALL_SLOTS = 64; // small-card slots on the sphere

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const logoMarkup = (o: Card, size: number) =>
  `<span class="csph-logo" style="font-size:${size}px;color:${
    o.color === "fg" ? "var(--csph-fg)" : o.color
  }">${o.svg}</span>`;

const cardMarkup = (o: Card) => {
  const label = escapeHtml(o.label);
  if (o.hero) {
    return `<div class="csph-art">${logoMarkup(o, o.w * 0.4)}<span class="csph-label" style="font-size:${Math.max(
      12,
      o.w * 0.072,
    )}px">${label}</span></div>`;
  }
  const caption =
    o.w > 150
      ? `<span class="csph-label csph-label-sm" style="font-size:${Math.max(
          10,
          o.w * 0.085,
        )}px">${label}</span>`
      : "";
  return `<div class="csph-art csph-art-small">${logoMarkup(o, o.w * 0.46)}${caption}</div>`;
};

/** builds the same field every time (seeded); logos repeat as needed */
function buildCards(logos: CardSphereLogo[]): Card[] {
  if (logos.length === 0) return [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (i: number) => logos[i % logos.length] ?? logos[0]!;

  const heroSizes: [number, number][] = [
    [412, 515],
    [420, 528],
    [390, 495],
    [415, 516],
    [410, 501],
    [420, 525],
    [421, 533],
    [420, 525],
  ];
  const heroRz = [-1.5, 0.5, -1, 1, -0.5, 1.5, -1, 0.8];

  const heroes: Card[] = heroSizes.map(([w, h], i) => {
    const logo = pick(i);
    return {
      w,
      h,
      rz: heroRz[i] ?? 0,
      p: fib(HERO_COUNT, i, 1.1),
      hero: true,
      elevated: i % 2 === 1,
      label: logo.label,
      color: logo.color ?? "fg",
      svg: logo.svg,
    };
  });

  const small: Card[] = [];
  for (let i = 0; i < SMALL_SLOTS; i++) {
    const p = fib(SMALL_SLOTS, i, 0.37);
    p.x += (rnd() - 0.5) * 0.08;
    p.y += (rnd() - 0.5) * 0.08;
    p.z += (rnd() - 0.5) * 0.08;
    const q = norm(p);
    if (heroes.some((h) => dot(h.p, q) > 0.9)) continue; // keep air around each hero
    const logo = pick(HERO_COUNT + i);
    const w = 110 + rnd() * 110;
    const h = w * (1.05 + rnd() * 0.3);
    small.push({
      w,
      h,
      rz: (rnd() - 0.5) * 8,
      p: q,
      elevated: rnd() < 0.35,
      label: logo.label,
      color: logo.color ?? "fg",
      svg: logo.svg,
    });
  }
  return [...heroes, ...small];
}

const CSS = `
.csph{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;background:transparent;contain:strict;user-select:none;-webkit-user-select:none;outline:none;touch-action:pan-y;cursor:grab;font-family:var(--font-sans,Inter,system-ui,sans-serif);--csph-card:#1d1d1d;--csph-card-2:#242424;--csph-border:rgba(255,255,255,.09);--csph-fg:#f2f2f2;--csph-muted:#a1a1aa;--csph-shadow:rgba(0,0,0,.55)}
.csph.light{--csph-card:#ffffff;--csph-card-2:#f4f4f5;--csph-border:#e4e4e7;--csph-fg:#18181b;--csph-muted:#71717a;--csph-shadow:rgba(24,24,27,.14)}
.csph.grabbing{cursor:grabbing}
.csph-c{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity;overflow:hidden;backface-visibility:hidden;box-sizing:border-box;background:var(--csph-card);border:1px solid var(--csph-border);box-shadow:0 14px 34px -18px var(--csph-shadow)}
.csph-c.csph-c-2{background:var(--csph-card-2)}
.csph-art{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6%;padding:8%;box-sizing:border-box;text-align:center}
.csph-art-small{gap:10%}
.csph-logo{display:inline-flex;align-items:center;justify-content:center;line-height:0}
.csph-logo svg{display:block;width:1em;height:1em}
.csph-label{font-weight:600;line-height:1;letter-spacing:-.02em;color:var(--csph-fg);white-space:nowrap}
.csph-label-sm{font-weight:500;color:var(--csph-muted)}
@media (prefers-reduced-motion:reduce){.csph-c{will-change:auto}}
`;

export default function CardSphere({
  logos,
  theme = "dark",
  allowThemeToggle = true,
  onThemeChange,
  onSettle,
  className,
  style,
}: CardSphereProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cb = useRef({ onThemeChange, onSettle, allowThemeToggle, logos });
  cb.current = { onThemeChange, onSettle, allowThemeToggle, logos };

  // theme prop → class (the user can still toggle it when allowed)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    el.classList.toggle("light", theme === "light");
    el.classList.toggle("dark", theme !== "light");
  }, [theme]);

  useEffect(() => {
    const root = rootRef.current!;
    const ALL = buildCards(cb.current.logos);
    if (ALL.length === 0) return;
    const heroes = ALL.filter((o) => o.hero);
    for (const o of ALL) {
      const e = document.createElement("div");
      e.className = "csph-c" + (o.elevated ? " csph-c-2" : "");
      e.style.width = o.w + "px";
      e.style.height = o.h + "px";
      e.style.borderRadius = Math.max(4, o.w * 0.03) + "px";
      e.innerHTML = cardMarkup(o);
      (e as HTMLDivElement & { _o?: Card })._o = o;
      root.appendChild(e);
      o.el = e;
      o.hv = 1;
    }

    let W = 0;
    let H = 0;
    let u = 1;
    let F = 1;
    let Ax = 1;
    let Ay = 1;
    const size = () => {
      const r = root.getBoundingClientRect();
      W = r.width;
      H = r.height;
      u = Math.min(W, H * 0.8) / 720;
      F = 502 * u;
      // stretch the sphere into an ellipsoid that fills the frame
      Ax = Math.max(1, ((W / 2) / (F * 0.577)) * 0.97);
      Ay = Math.max(1, ((H / 2) / (F * 0.577)) * 0.97);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);

    const FRONT = V(0, 0, 1);
    const firstHero = heroes[0];
    if (!firstHero) return;
    let rot = qbetween(firstHero.p, FRONT);
    let wv = V(0, 0, 0);
    let drag: { x: number; y: number; moved: number } | null = null;
    let snap: { from: Quat; to: Quat; t0: number; ms: number; hero: number } | null = null;
    let hover: Card | null = null;
    let lastInput = 0;
    let settled = true; // settled: at rest, no snap needed

    const startSnap = (target?: Card | null) => {
      const sp = Math.hypot(wv.x, wv.y, wv.z);
      const ahead = sp > 0 ? qnorm(qmul(qaxis(wv, Math.min(2.4, sp * 0.3)), rot)) : rot;
      let best: Card = target || firstHero;
      let bz = -2;
      if (!target) {
        for (const h of heroes) {
          const z = qrot(ahead, h.p).z;
          if (z > bz) {
            bz = z;
            best = h;
          }
        }
      }
      const to = qnorm(qmul(qbetween(qrot(rot, best.p), FRONT), rot));
      const ang =
        2 *
        Math.acos(
          clamp(
            Math.abs(rot[0] * to[0] + rot[1] * to[1] + rot[2] * to[2] + rot[3] * to[3]),
          ),
        );
      snap = {
        from: rot,
        to,
        t0: performance.now(),
        ms: 420 + ang * 260,
        hero: heroes.indexOf(best),
      };
      settled = false;
    };

    const render = (dt: number) => {
      const cx = W / 2;
      const cy = H / 2;
      if (!drag && !snap) {
        const sp = Math.hypot(wv.x, wv.y, wv.z);
        if (sp > 0.02) {
          rot = qnorm(qmul(qaxis(wv, sp * dt), rot));
          const k = Math.pow(0.88, dt * 30);
          wv = V(wv.x * k, wv.y * k, wv.z * k);
        }
        if (!settled && sp < 1.6 && performance.now() - lastInput > 60) startSnap();
      }
      if (snap) {
        const t = clamp((performance.now() - snap.t0) / snap.ms);
        rot = qslerp(snap.from, snap.to, SETTLE(t));
        if (t >= 1) {
          const h = snap.hero;
          snap = null;
          wv = V(0, 0, 0);
          settled = true;
          cb.current.onSettle?.(h);
        }
      }
      for (const o of ALL) {
        const e = o.el!;
        const q = qrot(rot, o.p);
        const d = 2 - q.z;
        const s = 1 / d;
        const sx = cx + q.x * F * s * Ax;
        const sy = cy - q.y * F * s * Ay;
        const k = clamp((q.z - 0.2) / 0.55);
        const hf = o.hero ? lerp(0.5, 1, k * k * (3 - 2 * k)) : 0.5; // heroes grow only near the front
        const sc = s * u * hf;
        const ry = Math.atan2(q.x, Math.max(0.2, q.z)) * 57.3 * 0.35;
        const rx = Math.atan2(q.y, Math.max(0.2, q.z)) * 57.3 * 0.35;
        o.hv = lerp(o.hv ?? 1, o === hover ? 1.04 : 1, 1 - Math.pow(0.001, dt));
        const ew = o.w * sc * o.hv;
        const eh = o.h * sc * o.hv;
        if (sx + ew < -40 || sx - ew > W + 40 || sy + eh < -40 || sy - eh > H + 40) {
          if (e.style.display !== "none") e.style.display = "none";
          continue;
        }
        if (e.style.display === "none") e.style.display = "";
        e.style.transform = `translate(${sx}px,${sy}px) scale(${sc * o.hv}) perspective(${
          o.w * 2.6
        }px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${o.rz}deg) translate(${-o.w / 2}px,${
          -o.h / 2
        }px)`;
        e.style.zIndex = String(Math.round((3 - d) * 1000));
        e.style.opacity = String(
          o.hero ? clamp((q.z + 0.9) / 0.3) : clamp((q.z + 0.8) / 0.35),
        );
      }
    };

    const samples: [number, number, number][] = [];
    const turn = (dx: number, dy: number) => {
      const ang = Math.hypot(dx / Ax, dy / Ay) / (F * 0.5);
      if (ang > 0) rot = qnorm(qmul(qaxis(V(dy / Ay, dx / Ax, 0), ang), rot));
    };
    const flick = (vx: number, vy: number) => {
      const k = 1 / (F * 0.5);
      wv = V((vy / Ay) * k, (vx / Ax) * k, 0);
    };
    const cardAt = (t: EventTarget | null) =>
      ((t as Element | null)?.closest?.(".csph-c") as (HTMLElement & { _o?: Card }) | null)
        ?._o ?? null;
    const toggle = () => {
      if (!cb.current.allowThemeToggle) return;
      const light = root.classList.toggle("light");
      root.classList.toggle("dark", !light);
      cb.current.onThemeChange?.(light ? "light" : "dark");
    };

    const onDown = (e: PointerEvent) => {
      root.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      snap = null;
      wv = V(0, 0, 0);
      settled = false;
      samples.length = 0;
      root.classList.add("grabbing");
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) {
        hover = cardAt(e.target);
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      turn(dx, dy);
      const now = performance.now();
      samples.push([now, dx, dy]);
      while (samples.length && now - samples[0]![0] > 90) samples.shift();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      root.classList.remove("grabbing");
      const moved = drag.moved;
      drag = null;
      lastInput = performance.now();
      if (moved < 6) {
        const o = cardAt(e.target);
        startSnap(o && o.hero ? o : null); // click → bring it to the front
        return;
      }
      const span =
        samples.length > 1
          ? Math.max(
              0.016,
              (samples[samples.length - 1]![0] - samples[0]![0]) / 1000,
            )
          : 0.016;
      flick(
        samples.reduce((a, s) => a + s[1], 0) / span,
        samples.reduce((a, s) => a + s[2], 0) / span,
      );
    };
    const onLeave = () => {
      if (!drag) hover = null;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      snap = null;
      settled = false;
      const dx = -(e.shiftKey ? e.deltaY : e.deltaX);
      const dy = e.shiftKey ? 0 : -e.deltaY;
      turn(dx * 0.6, dy * 0.6);
      flick(dx * 9, dy * 9);
      lastInput = performance.now() + 90;
    };
    const onKey = (e: KeyboardEvent) => {
      const m = (
        {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        } as Record<string, number[]>
      )[e.key];
      if (m) {
        e.preventDefault();
        snap = null;
        settled = false;
        flick(-(m[0] ?? 0) * 1500 * u, -(m[1] ?? 0) * 1500 * u);
        lastInput = performance.now();
      }
      if (e.key === "t" || e.key === "T") toggle();
    };
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("keydown", onKey);
    root.addEventListener("dblclick", toggle);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) render(dt);
    };
    render(0);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("dblclick", toggle);
      ALL.forEach((o) => o.el?.remove());
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <div
        ref={rootRef}
        className={["csph", className].filter(Boolean).join(" ")}
        style={style}
        tabIndex={0}
        role="application"
        aria-label="Technology cards. Drag, scroll or use the arrow keys to turn."
      />
    </>
  );
}
