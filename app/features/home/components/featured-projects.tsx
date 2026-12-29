import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProjectCard } from "@/features/projects/project-card";
import { SampleNotice } from "@/features/shared/sample-notice";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Project } from "@/types/portfolio";

export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const hasSamples = projects.some((project) => project.isDemo);

  return (
    <section className="border-t border-border bg-surface/30 py-20 lg:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Selected work"
          title="Featured projects"
          description="A closer look at the projects that show how I build for the web."
          actions={
            <Button asChild variant="outline">
              <Link href="/projects">
                All projects
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          }
        />

        {hasSamples ? (
          <SampleNotice>
            The projects shown here are clearly labelled sample entries. Real
            project data will be added from the backend.
          </SampleNotice>
        ) : null}

        {projects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <GlassCard tilt={4}>
            <EmptyState
              icon={ArrowUpRight}
              title="Projects are coming soon"
              description="Project details will appear here once they are added."
            />
          </GlassCard>
        )}
      </Container>
    </section>
  );
}
