"use client";

import { Download, Phone } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import Link from "next/link";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SocialLinks } from "@/features/shared/social-links";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { Container } from "@/components/ui/container";
import { IDCardLanyard } from "@/components/ui/id-card-lanyard";
import dynamic from "next/dynamic";
import { prefersReducedMotion } from "@/lib/animations/gsap";
import type { Profile } from "@/types/portfolio";

const ParticleTextEffect = dynamic(
  () =>
    import("@/components/ui/particle-text-effect").then(
      (mod) => mod.ParticleTextEffect,
    ),
  {
    ssr: false,
  },
);

const TubesBackground = dynamic(
  () =>
    import("@/components/ui/neon-flow").then((mod) => mod.TubesBackground),
  {
    ssr: false,
  },
);

export const Hero = React.memo(function Hero({ profile }: { profile: Profile }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const githubJumpRef = useRef<HTMLSpanElement>(null);
  const [jumping, setJumping] = useState(false);
  const [ready, setReady] = useState(false);
  // Wait for mount before picking the background. The server cannot know the
  // screen width, so a different first render would break hydration.
  const [viewport, setViewport] = useState<"pending" | "mobile" | "desktop">("pending");
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setViewport(query.matches ? "mobile" : "desktop");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const check = () => {
      try {
        if (sessionStorage.getItem("portfolio-intro-seen") === "1") {
          setReady(true);
          return true;
        }
      } catch {
        setReady(true);
        return true;
      }
      return false;
    };
    if (check()) return;
    const handler = () => setReady(true);
    window.addEventListener("portfolio-intro-complete", handler);
    const fallback = window.setTimeout(() => setReady(true), 10000);
    return () => {
      window.removeEventListener("portfolio-intro-complete", handler);
      window.clearTimeout(fallback);
    };
  }, []);
  // GitHub icon (with its text) jumps about 0.5 inches every 2 seconds.
  useEffect(() => {
    const jumper = githubJumpRef.current;
    if (!jumper || prefersReducedMotion()) return;

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.15 });
    tl.call(() => setJumping(true))
      .to(jumper, { y: -48, duration: 0.32, ease: "power2.out" })
      .to(jumper, { y: 0, duration: 0.36, ease: "power2.in" })
      .to(
        jumper,
        { scaleY: 0.88, scaleX: 1.08, duration: 0.07, ease: "power1.out" },
        "-=0.04",
      )
      .to(jumper, {
        scaleY: 1,
        scaleX: 1,
        duration: 0.14,
        ease: "back.out(2)",
      })
      .call(() => setJumping(false));

    return () => {
      tl.kill();
      gsap.set(jumper, { clearProps: "transform" });
    };
  }, []);

  const githubUrl =
    profile.socials.find((link) => link.platform === "github")?.href ??
    "https://github.com/2002abhishekdhiman-jpg";
  const linkedinUrl =
    profile.socials.find((link) => link.platform === "linkedin")?.href ??
    "https://www.linkedin.com/in/abhishek-dhiman-7a3a623b8/";
  const profileImage =
    profile.profileImage || "https://avatars.githubusercontent.com/u/247941091?v=4";

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const sessionKey = "hero-name-animated";
    if (sessionStorage.getItem(sessionKey) === "1") return;

    const chars = rootRef.current?.querySelectorAll<HTMLElement>("[data-char]");
    if (!chars || chars.length === 0) return;

    gsap.set(chars, { opacity: 0, y: 24 });
    gsap.to(chars, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.03,
      ease: "power3.out",
      onComplete: () => sessionStorage.setItem(sessionKey, "1"),
    });
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden border-b border-border"
      aria-label="Hero section"
    >
      {viewport === "mobile" ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(249,103,251,0.18),_transparent_60%),radial-gradient(ellipse_at_bottom,_rgba(83,188,40,0.12),_transparent_60%)]"
        />
      ) : viewport === "desktop" ? (
        <TubesBackground className="absolute inset-0 min-h-screen opacity-80 mix-blend-lighten" />
      ) : null}
      <Container className="relative z-10 flex min-w-0 max-w-none flex-col items-center gap-7 px-5 py-12 text-center sm:px-8 sm:py-16 lg:px-24">
        <p className="type-label inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[0.625rem] text-accent sm:text-xs">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {profile.title}
        </p>

        <div className="flex flex-col gap-4">
          {ready ? (
            <ParticleTextEffect text={profile.name} className="mx-auto w-full max-w-5xl text-foreground" />
          ) : (
            <div className="mx-auto w-full max-w-5xl" aria-hidden="true" />
          )}
          {profile.shortBio ? (
            <p className="type-body-lg mx-auto max-w-xl text-muted-foreground">
              {profile.shortBio}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <GlossySliderButton href="/projects" variant="primary" size="lg">
            View Projects
          </GlossySliderButton>
          <Button asChild variant="outline" size="lg">
            <Link href="/resume">
              <Download aria-hidden="true" className="size-4" />
              Download Resume
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg">
            <a href="tel:+919258345335">
              <Phone aria-hidden="true" className="size-4" />
              Make call
            </a>
          </Button>
          <div className="group relative">
            <Link
              href="/github"
              aria-label="GitHub activity"
              className="relative inline-flex h-12 w-12 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-foreground backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <span
                ref={githubJumpRef}
                className="relative inline-flex h-full w-full origin-bottom items-center justify-center"
              >
                <span
                  className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-background/80 px-2 py-1 text-xs text-foreground transition-opacity duration-200 ${
                    jumping ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {jumping ? "Give me attention" : "GitHub"}
                </span>
                <FaGithub aria-hidden="true" className="size-5" />
              </span>
            </Link>
          </div>
          <div className="group relative">
            <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-background/80 px-2 py-1 text-xs text-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              LinkedIn
            </span>
            <a
              href="https://www.linkedin.com/in/abhishek-dhiman-7a3a623b8/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-sky-300/30 bg-sky-500/20 text-sky-700 backdrop-blur-md transition-colors hover:bg-sky-500/30 dark:bg-sky-400/20 dark:text-sky-100 dark:hover:bg-sky-400/30"
            >
              <FaLinkedinIn aria-hidden="true" className="size-5" />
            </a>
          </div>
        </div>

        <SocialLinks links={profile.socials} />
      </Container>

      <div className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
        <IDCardLanyard
          contained
          name={profile.name}
          role={profile.title}
          brand={profile.name.toUpperCase()}
          brandTagline={profile.title}
          pillars={["Build", "Ship", "Scale"]}
          location={profile.location || "Noida, India"}
          idNumber="AD-2002"
          validThru="12/2029"
          site="abhishekdhiman.com"
          imageUrl={profileImage}
          githubUrl={githubUrl}
          linkedinUrl={linkedinUrl}
          anchorX="calc(100% - 150px)"
          anchorY={10}
          zIndex={30}
          showHint={false}
        />
      </div>
    </div>
  );
});
