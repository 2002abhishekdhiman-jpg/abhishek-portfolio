import { ArrowRight, Download, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/features/shared/social-links";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { GlassCard } from "@/components/ui/glass-card";
import type { Profile } from "@/types/portfolio";

export function Hero({ profile }: { profile: Profile }) {
  const firstName = profile.name.split(" ")[0] ?? profile.name;

  return (
    <div className="relative overflow-hidden border-b border-border" aria-label="Hero section">
      <Container className="grid items-center gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-24">
        <div className="flex flex-col items-start gap-7">
          <p className="type-label inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-accent">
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
            <Button asChild variant="primary" size="lg">
              <Link href="/projects">
                View Projects
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/resume">
                <Download aria-hidden="true" className="size-4" />
                Download Resume
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/contact">
                <Mail aria-hidden="true" className="size-4" />
                Contact
              </Link>
            </Button>
          </div>

          <SocialLinks links={profile.socials} />
        </div>

        <div className="relative mx-auto w-full max-w-sm lg:justify-self-end">
          <GlassCard contentClassName="overflow-hidden" tilt={4}>
            <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-destructive/70" />
              <span aria-hidden="true" className="size-2.5 rounded-full bg-warning/70" />
              <span aria-hidden="true" className="size-2.5 rounded-full bg-success/70" />
              <span className="type-label ml-2 text-muted-foreground">
                profile.ts
              </span>
            </div>

            <div className="p-6">
              <pre className="type-code custom-code-scroll overflow-x-auto text-muted-foreground">
                <code>
                  {`const profile = {
  name: "${profile.name}",
  role: "${profile.title}",
  stack: ["Next.js", "Express", "MongoDB"],
};`}
                </code>
              </pre>

              <div className="mt-6 flex items-center gap-4 border-t border-border pt-5">
                {profile.profileImage ? (
                  <Image
                    src={profile.profileImage}
                    alt={`Portrait of ${profile.name}`}
                    width={80}
                    height={80}
                    className="size-20 rounded-full border border-border object-cover"
                  />
                ) : (
                  <Avatar name={profile.name} size="xl" />
                )}
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-foreground">{profile.name}</p>
                  <p className="type-small text-accent">{profile.title}</p>
                  {!profile.profileImage ? (
                    <p className="type-label text-[0.625rem] text-muted-foreground">
                      Photo placeholder
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="absolute -bottom-4 -right-3 hidden sm:block" contentClassName="px-3 py-2" tilt={4}>
            <span className="type-label flex items-center gap-2 text-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
              Frontend + Backend
            </span>
          </GlassCard>
        </div>
      </Container>
    </div>
  );
}
