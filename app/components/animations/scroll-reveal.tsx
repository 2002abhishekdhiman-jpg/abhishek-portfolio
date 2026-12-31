"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  gsap,
  ScrollTrigger,
  prefersReducedMotion,
  registerGsapPlugins,
} from "@/lib/animations/gsap";

/** Elements that get a scroll-triggered entrance animation. */
const REVEAL_SELECTOR = [
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "blockquote",
  "li",
  "pre",
  "img",
  "figure",
  "article",
  ".glass-slot",
].join(",");

const FOOTER_SELECTOR = ".hwf-sub, .hwf-top, .hwf-rule";

const SKIP_SELECTOR = [
  "[data-no-reveal]",
  '[aria-hidden="true"]',
  ".hwf-sr",
  '[role="dialog"]',
  "[data-sonner-toaster]",
  "header",
].join(",");

/**
 * React attaches an internal property to every DOM node it hydrates.
 * Changing attributes or styles before that point makes hydration fail,
 * because the server HTML no longer matches the client props.
 */
function isHydrated(el: HTMLElement): boolean {
  return Object.keys(el).some(
    (key) =>
      key.startsWith("__reactFiber$") ||
      key.startsWith("__reactInternalInstance$"),
  );
}

function isRelevantMutation(records: MutationRecord[]) {
  return records.some((record) =>
    Array.from(record.addedNodes).some((node) => {
      if (!(node instanceof HTMLElement)) return false;
      if (node.id === "main-content" || node.matches("footer.hwf-root")) {
        return true;
      }
      return Boolean(
        node.closest("#main-content, footer.hwf-root") ||
          node.querySelector("#main-content, footer.hwf-root, main, footer"),
      );
    }),
  );
}

/**
 * Global GSAP ScrollTrigger entrance animations for the public site.
 * Animates headings, paragraphs, lists, cards, images and footer blocks as
 * they scroll into view. Respects the "reduce motion" system setting.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    registerGsapPlugins();

    const tweens: gsap.core.Tween[] = [];
    const revealed: HTMLElement[] = [];
    let pendingHydration = false;
    let hydrationTimer: number | null = null;

    const reveal = (
      el: HTMLElement,
      vars: { from: gsap.TweenVars; to: gsap.TweenVars },
    ) => {
      if (el.dataset.gsapReveal === "1") return;
      el.dataset.gsapReveal = "1";
      revealed.push(el);

      const tween = gsap.fromTo(el, vars.from, {
        ...vars.to,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
        onComplete: () => {
          gsap.set(el, { clearProps: "opacity,transform,scale" });
        },
      });
      tweens.push(tween);
    };

    const animateMain = () => {
      const main = document.getElementById("main-content");
      if (!main) return;

      main.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        if (el.closest(SKIP_SELECTOR)) return;
        if (el.dataset.gsapReveal === "1") return;
        if (!isHydrated(el)) {
          pendingHydration = true;
          return;
        }

        if (el.matches(".glass-slot, article, figure")) {
          reveal(el, {
            from: { opacity: 0, y: 34, scale: 0.985 },
            to: { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out" },
          });
          return;
        }

        if (el.matches("h1, h2, h3, h4")) {
          reveal(el, {
            from: { opacity: 0, y: 28 },
            to: { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          });
          return;
        }

        if (el.matches("img")) {
          reveal(el, {
            from: { opacity: 0, scale: 1.04 },
            to: { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
          });
          return;
        }

        if (el.matches("p, blockquote, pre")) {
          reveal(el, {
            from: { opacity: 0, y: 22 },
            to: { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          });
          return;
        }

        if (el.matches("li")) {
          reveal(el, {
            from: { opacity: 0, y: 16 },
            to: { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          });
          return;
        }

        reveal(el, {
          from: { opacity: 0, y: 24 },
          to: { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" },
        });
      });
    };

    const animateFooter = () => {
      document
        .querySelectorAll<HTMLElement>(`footer.hwf-root ${FOOTER_SELECTOR}`)
        .forEach((el) => {
          if (!isHydrated(el)) {
            pendingHydration = true;
            return;
          }
          reveal(el, {
            from: { opacity: 0, y: 26 },
            to: { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
          });
        });
    };

    let disposed = false;
    let scheduled = false;
    let started = false;
    let scanTimer: number | null = null;
    let idleId: number | null = null;
    let startTimer: number | null = null;
    let retryCount = 0;

    const scan = () => {
      scheduled = false;
      if (disposed) return;
      pendingHydration = false;
      animateMain();
      animateFooter();
      ScrollTrigger.refresh();
      // Hydration can finish in stages. Try again for a few seconds for the
      // elements that are still waiting for React.
      if (pendingHydration && retryCount < 20) {
        retryCount += 1;
        hydrationTimer = window.setTimeout(scan, 250);
      }
    };
    const scheduleScan = () => {
      if (scheduled || disposed) return;
      scheduled = true;
      scanTimer = window.setTimeout(scan, 90);
    };

    const observer = new MutationObserver((records) => {
      if (isRelevantMutation(records)) scheduleScan();
    });

    const startAnimating = () => {
      if (disposed || started) return;
      started = true;
      scheduleScan();
      observer.observe(document.body, { childList: true, subtree: true });
    };

    // Wait for the page to load and hydrate before touching React-owned DOM.
    // Mutating elements before hydration causes hydration mismatches.
    const queueStart = () => {
      if (disposed) return;
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(startAnimating, { timeout: 1000 });
      } else {
        startTimer = window.setTimeout(startAnimating, 80);
      }
    };

    const onLoad = () => {
      if (!started) return;
      ScrollTrigger.refresh();
    };

    if (document.readyState === "complete") {
      queueStart();
    } else {
      window.addEventListener("load", queueStart, { once: true });
    }
    window.addEventListener("load", onLoad);

    return () => {
      disposed = true;
      if (scanTimer !== null) window.clearTimeout(scanTimer);
      if (startTimer !== null) window.clearTimeout(startTimer);
      if (hydrationTimer !== null) window.clearTimeout(hydrationTimer);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      observer.disconnect();
      window.removeEventListener("load", queueStart);
      window.removeEventListener("load", onLoad);
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
      revealed.forEach((el) => {
        delete el.dataset.gsapReveal;
        if (!el.isConnected && pathname) return;
        gsap.set(el, { clearProps: "opacity,transform,scale" });
      });
    };
  }, [pathname]);

  return null;
}
