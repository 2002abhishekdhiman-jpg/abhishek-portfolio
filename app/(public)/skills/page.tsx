import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SkillsGrid } from "@/features/skills/skills-grid";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Technical skills of Abhishek Dhiman, grouped by frontend, backend, database, programming, tools, and other skills.",
};

async function SkillsContent() {
  const categories = await portfolioService.getSkillCategories();

  if (categories.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={Wrench}
          title="No skills added yet"
          description="Skills will appear here once they are added from the dashboard."
        />
      </GlassCard>
    );
  }

  return <SkillsGrid categories={categories} />;
}

export default function SkillsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Skills"
        title="Technical skills"
        description="The languages, frameworks, and tools I use to build web applications."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={6} />}>
          <SkillsContent />
        </Suspense>
      </Container>
    </>
  );
}
