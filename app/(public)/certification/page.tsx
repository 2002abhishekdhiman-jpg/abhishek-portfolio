import type { Metadata } from "next";
import { Award } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { CertificationList } from "@/features/certification/certification-list";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Certification",
  description: "Certifications and courses completed by Abhishek Dhiman.",
};

async function CertificationContent() {
  const certifications = await portfolioService.getCertifications();

  if (certifications.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={Award}
          title="Certifications coming soon"
          description="Certifications have not been added yet. They will appear here once supplied."
          action={
            <Button asChild variant="outline">
              <Link href="/about">About me</Link>
            </Button>
          }
        />
      </GlassCard>
    );
  }

  return <CertificationList entries={certifications} />;
}

export default function CertificationPage() {
  return (
    <>
      <PageHeader
        eyebrow="Certification"
        title="Certifications"
        description="Courses and certifications that support my work."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={2} />}>
          <CertificationContent />
        </Suspense>
      </Container>
    </>
  );
}
