"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { SkipForward } from "lucide-react";
import "./portfolio-intro.css";

const STORAGE_KEY = "portfolio-intro-seen";
const PENDING_CLASS = "intro-pending";

type Phrase = {
  text: string;
  textClass: string;
};

const PHRASES: Phrase[] = [
  {
    text: "ABHISHEK DHIMAN",
    textClass: "text-[clamp(2.55rem,9vw,8.8rem)] max-w-[1500px]",
  },
  {
    text: "FULL-STACK DEVELOPER",
    textClass: "text-[clamp(1.95rem,6.3vw,5.8rem)] max-w-[1300px]",
  },
  {
    text: "DESIGN. DEVELOP. DEPLOY.",
    textClass: "text-[clamp(1.8rem,5.6vw,5.2rem)] max-w-[1300px]",
  },
  {
    text: "TURNING IDEAS INTO DIGITAL EXPERIENCES.",
    textClass: "text-[clamp(1.55rem,4.9vw,4.7rem)] max-w-[min(92vw,900px)]",
  },
];

const TEXT_BASE =
  "mx-auto w-full px-[0.16em] py-[0.1em] text-balance font-sans font-bold uppercase leading-[0.95] tracking-[-0.045em] select-none";

function PhraseChars({
  text,
  animated,
}: {
  text: string;
  animated: boolean;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <Fragment key={`${word}-${wi}`}>
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, ci) => (
              <span
                key={ci}
                data-char={animated ? "" : undefined}
                className={[
                  "inline-block",
                  ch === "." ? "pi-dot" : "",
                  animated ? "pi-char" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

function IntroOverlay({ onFinish }: { onFinish: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let tl: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>(
        "[data-intro-line]",
        root,
      );
      const progress = root.querySelector<HTMLElement>("[data-progress]");
      const step = root.querySelector<HTMLElement>("[data-step]");
      const glow = root.querySelector<HTMLElement>("[data-glow]");

      tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => onFinishRef.current(),
      });
      timelineRef.current = tl;

      let cursor = 0.12;

      lines.forEach((line, index) => {
        const isLast = index === lines.length - 1;
        const chars = gsap.utils.toArray<HTMLElement>("[data-char]", line);
        const highlight = line.querySelector<HTMLElement>("[data-highlight]");
        const text = line.querySelector<HTMLElement>("[data-text]");
        const count = Math.max(chars.length, 1);

        const enterDur = isLast ? 0.5 : 0.46;
        const enterStagger = Math.min(0.024, 0.2 / count);
        const exitDur = isLast ? 0.36 : 0.32;
        const exitStagger = Math.min(0.008, 0.1 / count);
        const sweepIn = isLast ? 0.4 : 0.28;
        const sweepOut = isLast ? 0.4 : 0.28;
        const hold = isLast ? 0.14 : 0.06;

        const t = cursor;
        const enterEnd = t + enterDur + enterStagger * (count - 1);
        const sweepStart = Math.max(t + 0.16, enterEnd - enterDur * 0.55);
        const sweepPhase2Start = sweepStart + sweepIn + hold;
        const sweepEnd = sweepPhase2Start + sweepOut;
        const exitStart = Math.max(enterEnd + 0.06, sweepEnd + 0.06);
        const exitEnd =
          exitStart + exitDur + exitStagger * Math.ceil(count / 2) + 0.02;

        tl!.set(line, { autoAlpha: 1 }, t)
          .call(
            () => {
              if (step) step.textContent = String(index + 1).padStart(2, "0");
            },
            [],
            t,
          )
          .fromTo(
            chars,
            { yPercent: 130, scale: 1.32, opacity: 0 },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              duration: enterDur,
              ease: "expo.out",
              stagger: { each: enterStagger, from: "start" },
            },
            t,
          );

        if (text) {
          tl!.fromTo(
            text,
            { filter: "blur(9px)" },
            { filter: "blur(0px)", duration: 0.42, ease: "power2.out" },
            t,
          );
        }

        if (highlight) {
          tl!.to(
            highlight,
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: sweepIn,
              ease: "power2.inOut",
            },
            sweepStart,
          ).to(
            highlight,
            {
              clipPath: "inset(0% 0% 0% 100%)",
              duration: sweepOut,
              ease: "power2.inOut",
            },
            sweepPhase2Start,
          );
        }

        if (glow) {
          tl!.fromTo(
            glow,
            { opacity: 0.08, scale: 0.8 },
            {
              opacity: 0.34,
              scale: 1.1,
              duration: 0.75,
              ease: "sine.inOut",
              yoyo: true,
              repeat: 1,
            },
            t,
          );
        }

        // Dramatic letter pullback: the word contracts toward the centre.
        tl!.to(
          chars,
          {
            yPercent: -38,
            scale: 0.4,
            opacity: 0,
            duration: exitDur,
            ease: "expo.in",
            stagger: { each: exitStagger, from: "center" },
          },
          exitStart,
        ).set(line, { autoAlpha: 0 }, exitEnd);

        cursor = isLast ? exitEnd + 0.04 : exitStart + exitDur * 0.75;
      });

      const total = tl.duration();
      if (progress) {
        tl.fromTo(
          progress,
          { scaleX: 0 },
          { scaleX: 1, duration: total, ease: "none" },
          0,
        );
      }
    }, root);

    return () => {
      tl?.kill();
      timelineRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleSkip = useCallback(() => {
    timelineRef.current?.kill();
    onFinishRef.current();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSkip]);

  return (
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
      className="pi-root fixed inset-0 z-[200] flex h-dvh w-screen items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        y: "-100%",
        transition: { duration: 0.82, ease: [0.76, 0, 0.24, 1] },
      }}
    >
      <div aria-hidden="true" className="pi-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pi-vignette pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pi-grain pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        data-glow
        className="pi-glow pointer-events-none absolute left-1/2 top-1/2 size-[58vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.12 }}
        className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 font-mono text-[10px] uppercase tracking-[0.28em] text-white/45 sm:px-8 sm:py-6"
      >
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          Abhishek Dhiman
        </span>
        <span className="hidden sm:inline">Portfolio — 2026</span>
      </motion.div>

      <div className="relative h-full w-full">
        {PHRASES.map((phrase) => (
          <div
            key={phrase.text}
            data-intro-line
            className="pi-line pointer-events-none absolute inset-0 flex items-center justify-center px-4 sm:px-8"
          >
            <div className={`pi-stage ${phrase.textClass}`}>
              <p data-text className={`${TEXT_BASE} relative text-[#fafafa]`}>
                <PhraseChars text={phrase.text} animated />
              </p>
              <div data-highlight aria-hidden="true" className="pi-highlight">
                <p className={`${TEXT_BASE} text-[#09090b]`}>
                  <PhraseChars text={phrase.text} animated={false} />
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-white/45">
          <span data-step>01</span>
          <span className="relative block h-px w-20 overflow-hidden bg-white/15 sm:w-36">
            <span
              data-progress
              className="absolute inset-0 origin-left scale-x-0 bg-accent"
            />
          </span>
          <span>04</span>
        </div>

        <motion.button
          type="button"
          onClick={handleSkip}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="pi-skip pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
        >
          Skip intro
          <SkipForward aria-hidden="true" className="size-3.5" />
        </motion.button>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-70"
      />
    </motion.div>
  );
}

export function PortfolioIntro({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
  const [playedIntro, setPlayedIntro] = useState(false);
  const dispatchedRef = useRef(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      // Storage can be blocked; keep the intro off in that case.
      seen = true;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let cancelled = false;

    if (seen || reduced) {
      document.documentElement.classList.remove(PENDING_CLASS);
      queueMicrotask(() => {
        if (!cancelled) setPhase("done");
      });
      return () => {
        cancelled = true;
      };
    }

    document.documentElement.classList.add(PENDING_CLASS);
    queueMicrotask(() => {
      if (!cancelled) setPhase("playing");
    });

    return () => {
      cancelled = true;
      document.documentElement.classList.remove(PENDING_CLASS);
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    setPlayedIntro(true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "done") return;
    document.documentElement.classList.remove(PENDING_CLASS);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (dispatchedRef.current) return;
    const dispatch = () => {
      if (dispatchedRef.current) return;
      dispatchedRef.current = true;
      window.dispatchEvent(new Event("portfolio-intro-complete"));
    };
    const delay = playedIntro ? 850 : 0;
    const timer = window.setTimeout(dispatch, delay);
    return () => window.clearTimeout(timer);
  }, [phase, playedIntro]);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setPhase("done");
  }, []);

  const playing = phase === "playing";

  return (
    <>
      <motion.div
        data-site-content
        className="min-h-dvh"
        animate={{ opacity: playing ? 0 : 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={playing || undefined}
        inert={playing ? true : undefined}
      >
        {children}
      </motion.div>

      <AnimatePresence>
        {playing ? <IntroOverlay key="intro" onFinish={finish} /> : null}
      </AnimatePresence>
    </>
  );
}
