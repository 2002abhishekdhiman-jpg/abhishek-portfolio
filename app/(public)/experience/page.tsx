import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { ExperienceTimeline } from "@/features/experience/timeline";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Experience",
  description: "Professional experience of Abhishek Dhiman.",
};

async function ExperienceContent() {
  const experience = await portfolioService.getExperience();

  if (experience.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={Briefcase}
          title="Experience details coming soon"
          description="Verified work experience has not been added yet. Details will appear here once they are supplied."
          action={
            <Button asChild variant="outline">
              <Link href="/contact">Get in touch</Link>
            </Button>
          }
        />
      </GlassCard>
    );
  }

  return <ExperienceTimeline entries={experience} />;
}

export default function ExperiencePage() {
  return (
    <>
      <PageHeader
        eyebrow="Experience"
        title="Professional experience"
        description="My work history and the roles that shaped how I build software."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={2} />}>
          <ExperienceContent />
        </Suspense>
      </Container>
    </>
  );
}
