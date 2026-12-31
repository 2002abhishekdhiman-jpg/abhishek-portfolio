import { ArrowUpRight, FolderGit2, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { optimizeImageUrl } from "@/lib/image-url";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";

export type ProjectCardProps = {
  project: Project;
  className?: string;
};

export function ProjectCard({ project, className }: ProjectCardProps) {
  const visibleTech = project.technologies.slice(0, 4);
  const extraTech = project.technologies.length - visibleTech.length;

  return (
    <GlassCard
      className={cn("group", className)}
      contentClassName="flex h-full flex-col"
      tilt={6}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={`View project: ${project.title}`}
      >
        {project.coverImage ? (
          <Image
            src={optimizeImageUrl(project.coverImage, 800)}
            alt={`${project.title} cover image`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <FolderGit2 aria-hidden="true" className="size-8 opacity-60" />
            <span className="type-label flex items-center gap-1.5 text-[0.625rem]">
              <ImageIcon aria-hidden="true" className="size-3" />
              No cover image
            </span>
          </span>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="bg-surface/90">
            {project.category}
          </Badge>
          {project.isDemo ? (
            <Badge variant="warning" className="bg-surface/90">
              Sample project
            </Badge>
          ) : null}
        </div>
      </Link>

      <CardHeader className="pb-3">
        <CardTitle>
          <Link
            href={`/projects/${project.slug}`}
            className="rounded-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {project.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2">
          {project.summary}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pb-4">
        <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
          {visibleTech.map((tech) => (
            <li key={tech}>
              <Badge variant="outline">{tech}</Badge>
            </li>
          ))}
          {extraTech > 0 ? (
            <li>
              <Badge variant="outline">+{extraTech} more</Badge>
            </li>
          ) : null}
        </ul>
      </CardContent>

      <CardFooter className="justify-between border-t border-border pt-4">
        {project.featured ? (
          <span className="type-label text-accent">Featured</span>
        ) : (
          <span aria-hidden="true" />
        )}
        <Link
          href={`/projects/${project.slug}`}
          className="type-button inline-flex items-center gap-1.5 rounded-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View details
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </CardFooter>
    </GlassCard>
  );
}
