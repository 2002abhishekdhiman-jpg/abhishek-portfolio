import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { EducationTimeline } from "@/features/experience/timeline";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Education",
  description: "Education background of Abhishek Dhiman.",
};

async function EducationContent() {
  const education = await portfolioService.getEducation();

  if (education.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={GraduationCap}
          title="Education details coming soon"
          description="Verified education details have not been added yet. They will appear here once supplied."
          action={
            <Button asChild variant="outline">
              <Link href="/about">About me</Link>
            </Button>
          }
        />
      </GlassCard>
    );
  }

  return <EducationTimeline entries={education} />;
}

export default function EducationPage() {
  return (
    <>
      <PageHeader
        eyebrow="Education"
        title="Education"
        description="Academic background and qualifications."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={2} />}>
          <EducationContent />
        </Suspense>
      </Container>
    </>
  );
}
