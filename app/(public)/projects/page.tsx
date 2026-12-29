import type { Metadata } from "next";
import { FolderGit2 } from "lucide-react";
import { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeaturedProject } from "@/features/projects/featured-project";
import { ProjectsExplorer } from "@/features/projects/projects-explorer";
import { PageHeader } from "@/features/shared/page-header";
import { portfolioService } from "@/services";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore projects by Abhishek Dhiman. Search and filter by category and technology.",
};

async function ProjectsContent() {
  const projects = await portfolioService.getProjects();
  const featured = projects.find((project) => project.featured);

  if (projects.length === 0) {
    return (
      <GlassCard tilt={4}>
        <EmptyState
          icon={FolderGit2}
          title="No projects yet"
          description="Projects will appear here once they are added from the dashboard."
        />
      </GlassCard>
    );
  }

  return (
    <div className="flex flex-col gap-14">
      {featured ? (
        <section className="flex flex-col gap-6">
          <SectionHeading eyebrow="Featured" title="Featured project" />
          <FeaturedProject project={featured} />
        </section>
      ) : null}

      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="All projects"
          title="Browse the collection"
          description="Use search and filters to find a project by name, category, or technology."
        />
        <ProjectsExplorer projects={projects} />
      </section>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="Things I have built"
        description="A collection of projects that show how I design, build, and ship web applications."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={4} />}>
          <ProjectsContent />
        </Suspense>
      </Container>
    </>
  );
}
