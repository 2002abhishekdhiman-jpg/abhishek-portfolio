import { ArrowUpRight, Database, Layers, Server } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Profile } from "@/types/portfolio";

const focusAreas = [
  {
    icon: Layers,
    title: "Frontend",
    text: "Responsive interfaces, reusable components, and accessible markup.",
  },
  {
    icon: Server,
    title: "Backend",
    text: "Express services, REST APIs, validation, and error handling.",
  },
  {
    icon: Database,
    title: "Database",
    text: "MongoDB models and queries designed around real access patterns.",
  },
];

export function AboutPreview({ profile }: { profile: Profile }) {
  return (
    <section className="py-20 lg:py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading
            eyebrow="About"
            title="A developer who cares about the details"
          />
          <p className="type-body text-muted-foreground">
            {profile.shortBio ||
              "Learn more about my background, development interests, and goals."}
          </p>
          <Button asChild variant="outline">
            <Link href="/about">
              More about me
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          {focusAreas.map((area) => {
            const Icon = area.icon;
            return (
              <GlassCard key={area.title} contentClassName="flex gap-4 p-6" tilt={4}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="type-subsection-title text-foreground">
                    {area.title}
                  </h3>
                  <p className="type-small text-muted-foreground">{area.text}</p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
