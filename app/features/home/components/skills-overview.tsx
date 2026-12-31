import { ArrowUpRight, Wrench } from "lucide-react";
import Link from "next/link";
import { SampleNotice } from "@/features/shared/sample-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { TechIcon } from "@/components/ui/tech-icon";
import type { SkillCategory } from "@/types/portfolio";

export function SkillsOverview({
  categories,
}: {
  categories: SkillCategory[];
}) {
  const hasSamples = categories.some((category) => category.isDemo);

  return (
    <section className="py-20 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Toolkit"
          title="Skills and technologies"
          description="The tools I use to design, build, and ship web applications."
          actions={
            <Button asChild variant="outline">
              <Link href="/skills">
                All skills
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          }
        />

        {hasSamples ? (
          <SampleNotice>
            This is a sample skill list for layout purposes. The final list
            will use verified profile data.
          </SampleNotice>
        ) : null}

        {categories.length === 0 ? (
          <GlassCard tilt={4}>
            <EmptyState
              icon={Wrench}
              title="No skills added yet"
              description="Skills will appear here once they are added."
            />
          </GlassCard>
        ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <GlassCard key={category.id} tilt={6}>
              <CardHeader className="pb-3">
                <CardTitle>{category.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-wrap gap-1.5" aria-label={`${category.title} skills`}>
                  {category.skills.slice(0, 5).map((skill) => (
                    <li key={skill.id}>
                      <Badge variant="secondary" className="gap-1.5">
                        <TechIcon
                          logo={skill.logo}
                          name={skill.name}
                          className="size-3.5 shrink-0"
                        />
                        {skill.name}
                      </Badge>
                    </li>
                  ))}
                  {category.skills.length > 5 ? (
                    <li>
                      <Badge variant="outline">
                        +{category.skills.length - 5} more
                      </Badge>
                    </li>
                  ) : null}
                </ul>
              </CardContent>
            </GlassCard>
          ))}
        </div>
        )}
      </Container>
    </section>
  );
}
