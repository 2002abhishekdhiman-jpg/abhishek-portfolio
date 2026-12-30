import { Download, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/features/shared/social-links";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { Container } from "@/components/ui/container";
import type { Profile } from "@/types/portfolio";

export function Hero({ profile }: { profile: Profile }) {
  const firstName = profile.name.split(" ")[0] ?? profile.name;

  return (
    <div className="relative flex min-h-screen items-center overflow-hidden border-b border-border" aria-label="Hero section">
      <Container className="grid min-h-screen min-w-0 grid-cols-1 items-center gap-12 py-12 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-24">
        <div className="flex min-w-0 flex-col items-start gap-7">
          <p className="type-label inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-left text-accent">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {profile.title}
          </p>

          <div className="flex flex-col gap-4">
            <h1 className="type-display text-foreground">
              {firstName}
              <br />
              <span className="text-muted-foreground">
                {profile.name.split(" ").slice(1).join(" ")}
              </span>
            </h1>
            {profile.shortBio ? (
              <p className="type-body-lg max-w-xl text-muted-foreground">
                {profile.shortBio}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <GlossySliderButton href="/projects" variant="primary" size="lg">
              View Projects
            </GlossySliderButton>
            <Button asChild variant="outline" size="lg">
              <Link href="/resume">
                <Download aria-hidden="true" className="size-4" />
                Download Resume
              </Link>
            </Button>
            <div className="group relative">
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-background/80 px-2 py-1 text-xs text-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                GitHub
              </span>
              <Link
                href="/github"
                aria-label="GitHub activity"
                className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-foreground backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <FaGithub aria-hidden="true" className="size-5" />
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
                className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-sky-300/30 bg-sky-400/20 text-sky-100 backdrop-blur-md transition-colors hover:bg-sky-400/30"
              >
                <FaLinkedinIn aria-hidden="true" className="size-5" />
              </a>
            </div>
            <Button asChild variant="ghost" size="lg">
              <Link href="/contact">
                <Mail aria-hidden="true" className="size-4" />
                Contact
              </Link>
            </Button>
          </div>

          <SocialLinks links={profile.socials} />
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-sm lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-full lg:w-1/2 lg:max-w-none">
          {profile.profileImage ? (
            <div className="relative h-screen w-full overflow-hidden lg:h-full">
              <Image
                src={profile.profileImage}
                alt={`Portrait of ${profile.name}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover [mask-image:linear-gradient(to_right,transparent_0%,black_30%,black_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_30%,black_100%)]"
              />
            </div>
          ) : (
            <div className="flex h-screen w-full items-center justify-center lg:h-full">
              <Avatar name={profile.name} size="xl" />
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
