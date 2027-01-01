import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Code2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectGallery } from "@/features/projects/project-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { Container } from "@/components/ui/container";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Separator } from "@/components/ui/separator";
import { portfolioService } from "@/services";
import { ProjectStructuredData } from "@/components/structured-data";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;

  try {
    const project = await portfolioService.getProjectBySlug(slug);
    if (!project) {
      return { title: "Project not found" };
    }
    const siteUrl = getSiteUrl();
    return {
      title: project.title,
      description: project.summary,
      openGraph: {
        title: project.title,
        description: project.summary,
        images: project.coverImage
          ? [
              {
                url: project.coverImage,
                width: 1200,
                height: 630,
              },
            ]
          : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: project.title,
        description: project.summary,
      },
      alternates: {
        canonical: `${siteUrl}/projects/${slug}`,
      },
    };
  } catch {
    return { title: "Project" };
  }
}

export default function ProjectDetailPage({
  params,
}: PageProps<"/projects/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="py-14 lg:py-20">
          <ContentSkeleton cards={2} />
        </Container>
      }
    >
      <ProjectDetail params={params} />
    </Suspense>
  );
}

type ProjectParams = PageProps<"/projects/[slug]">["params"];

async function ProjectDetail({ params }: { params: ProjectParams }) {
  const { slug } = await params;
  const project = await portfolioService.getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <ProjectStructuredData
        title={project.title}
        description={project.summary}
        url={project.liveUrl}
      />
      <section className="border-b border-border bg-surface/30">
        <Container className="flex flex-col gap-6 py-12 lg:py-16">
          <Link
            href="/projects"
            className="type-small inline-flex w-fit items-center gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All projects
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{project.category}</Badge>
            {project.featured ? <Badge variant="secondary">Featured</Badge> : null}
          </div>

          <h1 className="type-page-title max-w-3xl text-foreground">
            {project.title}
          </h1>
          <p className="type-body-lg max-w-2xl text-muted-foreground">
            {project.summary}
          </p>
        </Container>
      </section>

      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-20">
        <div className="flex flex-col gap-12">
          <section className="flex flex-col gap-4">
            <h2 className="type-section-title text-foreground">Overview</h2>
            <p className="type-body-lg text-muted-foreground">
              {project.description}
            </p>
          </section>

          {project.features.length > 0 ? (
            <section className="flex flex-col gap-5">
              <h2 className="type-section-title text-foreground">
                Key features
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li
                    key={feature}
                    className="type-small flex items-start gap-2.5 rounded-lg border border-border bg-surface p-4 text-foreground"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-accent"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.screenshots.length > 0 ? (
            <section className="flex flex-col gap-5">
              <h2 className="type-section-title text-foreground">
                Screenshots
              </h2>
              <ProjectGallery screenshots={project.screenshots} />
            </section>
          ) : null}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <GlassCard tilt={6}>
            <CardHeader>
              <CardTitle>Project details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="type-label text-muted-foreground">Category</h3>
                <p className="type-small text-foreground">{project.category}</p>
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <h3 className="type-label text-muted-foreground">
                  Technologies
                </h3>
                <ul className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <li key={tech}>
                      <Badge variant="secondary">{tech}</Badge>
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              <div className="flex flex-col gap-3">
                <h3 className="type-label text-muted-foreground">Links</h3>
                {project.githubUrl || project.liveUrl ? (
                  <div className="flex flex-col gap-2">
                    {project.liveUrl ? (
                      <GlossySliderButton
                        href={project.liveUrl}
                        external
                        variant="primary"
                        icon={<ExternalLink />}
                      >
                        Live demo
                      </GlossySliderButton>
                    ) : null}
                    {project.githubUrl ? (
                      <Button asChild variant="outline" size="md">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Code2 aria-hidden="true" className="size-4" />
                          Source code
                        </a>
                      </Button>
                    ) : null}
                  </div>
                ) : (
                  <p className="type-small text-muted-foreground">
                    No demo or source links have been added for this project.
                  </p>
                )}
              </div>
            </CardContent>
          </GlassCard>
        </aside>
      </Container>
    </>
  );
}
