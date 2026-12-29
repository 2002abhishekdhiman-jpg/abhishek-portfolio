import { ArrowUpRight, CheckCircle2, FolderGit2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types/portfolio";

export function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className="grid overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative min-h-64 border-b border-border bg-secondary/50 lg:min-h-full lg:border-b-0 lg:border-r">
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={`${project.title} cover image`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-10 text-muted-foreground">
            <FolderGit2 aria-hidden="true" className="size-10 opacity-60" />
            <span className="type-label text-[0.625rem]">
              Featured project preview
            </span>
          </div>
        )}
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <Badge variant="secondary" className="bg-surface/90">
            Featured
          </Badge>
          {project.isDemo ? (
            <Badge variant="warning" className="bg-surface/90">
              Sample project
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-2">
          <p className="type-label text-accent">{project.category}</p>
          <h2 className="type-section-title text-foreground">
            {project.title}
          </h2>
          <p className="type-body text-muted-foreground">{project.summary}</p>
        </div>

        <ul className="flex flex-col gap-2" aria-label="Key features">
          {project.features.slice(0, 3).map((feature) => (
            <li
              key={feature}
              className="type-small flex items-start gap-2 text-foreground/90"
            >
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-accent"
              />
              {feature}
            </li>
          ))}
        </ul>

        <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.technologies.map((tech) => (
            <li key={tech}>
              <Badge variant="outline">{tech}</Badge>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-2">
          <Button asChild>
            <Link href={`/projects/${project.slug}`}>
              View project details
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
