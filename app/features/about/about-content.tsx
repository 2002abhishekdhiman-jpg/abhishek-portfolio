import { ArrowUpRight, Compass, Rocket, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { portfolioService } from "@/services";

const COMING_SOON = "Details will be added soon.";

function withFallback(value: string | undefined) {
  return value && value.trim().length > 0 ? value : COMING_SOON;
}

export async function AboutContent() {
  const profile = await portfolioService.getProfile();
  const { about } = profile;

  const blocks = [
    {
      id: "background",
      label: "Background",
      icon: Compass,
      title: "Professional background",
      text: withFallback(about.background),
    },
    {
      id: "interests",
      label: "Interests",
      icon: Sparkles,
      title: "Development interests",
      text: withFallback(about.developmentInterests),
    },
    {
      id: "goals",
      label: "Goals",
      icon: Target,
      title: "Career goals",
      text: withFallback(about.careerGoals),
    },
    {
      id: "journey",
      label: "Journey",
      icon: Rocket,
      title: "My journey",
      text: withFallback(about.journey),
    },
  ];

  return (
    <div className="flex flex-col gap-16">
      <section className="grid gap-8 lg:grid-cols-[0.35fr_0.65fr] lg:gap-14">
        <SectionHeading
          eyebrow="Introduction"
          title="Who I am"
          className="lg:flex-col lg:items-start"
        />
        <div className="flex flex-col gap-5">
          <p className="type-body-lg text-foreground">
            {withFallback(profile.shortBio)}
          </p>
          <p className="type-body text-muted-foreground">
            {withFallback(about.introduction)}
          </p>
          <ul className="flex flex-wrap gap-3 pt-2">
            <li>
              <Button asChild variant="accent">
                <Link href="/projects">
                  View projects
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="outline">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </li>
          </ul>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Profile"
          title="Background, interests, and goals"
        />
        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((block) => {
            const Icon = block.icon;
            return (
              <GlassCard key={block.id} id={block.id} className="scroll-mt-24" tilt={6}>
                <CardHeader>
                  <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-secondary text-accent">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <p className="type-label text-accent">{block.label}</p>
                  <CardTitle>{block.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="type-body text-muted-foreground">{block.text}</p>
                </CardContent>
              </GlassCard>
            );
          })}
        </div>
      </section>

      <GlassCard contentClassName="flex flex-col gap-5 p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10" tilt={6}>
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="type-section-title text-foreground">
            Technical interests
          </h2>
          <p className="type-body text-muted-foreground">
            {withFallback(about.technicalInterests)}
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/skills">Explore my toolkit</Link>
        </Button>
      </GlassCard>
    </div>
  );
}
