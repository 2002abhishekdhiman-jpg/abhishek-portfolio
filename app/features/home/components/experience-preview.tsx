import { Briefcase } from "lucide-react";
import Link from "next/link";
import { ExperienceTimeline } from "@/features/experience/timeline";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ExperienceEntry } from "@/types/portfolio";

export function ExperiencePreview({
  entries,
}: {
  entries: ExperienceEntry[];
}) {
  return (
    <section className="border-t border-border bg-surface/30 py-20 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Experience"
          title="Where I have worked"
          description="A short view of my professional experience."
          actions={
            <Button asChild variant="outline">
              <Link href="/experience">Full experience</Link>
            </Button>
          }
        />

        {entries.length > 0 ? (
          <ExperienceTimeline entries={entries.slice(0, 2)} />
        ) : (
          <GlassCard tilt={4}>
            <EmptyState
              icon={Briefcase}
              title="Experience details coming soon"
              description="Verified work experience will appear here once it is added."
            />
          </GlassCard>
        )}
      </Container>
    </section>
  );
}
