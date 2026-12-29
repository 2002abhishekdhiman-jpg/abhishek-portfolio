"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/** Register GSAP plugins once, on the client only. */
export function registerGsapPlugins() {
  if (registered || typeof window === "undefined") {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Run GSAP code inside a scoped context and clean up everything it creates.
 * The returned function reverts tweens, timelines, and ScrollTriggers.
 *
 * Usage in a client component:
 *   useEffect(() => createGsapContext(scopeRef, (ctx) => { ... }), []);
 */
export function createGsapContext(
  scope: Element | string,
  setup: (context: gsap.Context) => void,
): () => void {
  if (prefersReducedMotion()) {
    return () => {};
  }

  registerGsapPlugins();
  const context = gsap.context(setup, scope);

  return () => context.revert();
}

export { gsap, ScrollTrigger };
