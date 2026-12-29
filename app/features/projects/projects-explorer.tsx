"use client";

import { Search, SearchX } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useMemo, useState } from "react";
import { ProjectCard } from "./project-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Project } from "@/types/portfolio";

type ProjectExplorerProps = {
  projects: Project[];
};

const ALL = "all";

export function ProjectsExplorer({ projects }: ProjectExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [technology, setTechnology] = useState(ALL);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category))).sort(),
    [projects],
  );

  const technologies = useMemo(
    () =>
      Array.from(
        new Set(projects.flatMap((project) => project.technologies)),
      ).sort(),
    [projects],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesQuery =
        needle === "" ||
        project.title.toLowerCase().includes(needle) ||
        project.summary.toLowerCase().includes(needle) ||
        project.technologies.some((tech) =>
          tech.toLowerCase().includes(needle),
        );

      const matchesCategory =
        category === ALL || project.category === category;

      const matchesTechnology =
        technology === ALL || project.technologies.includes(technology);

      return matchesQuery && matchesCategory && matchesTechnology;
    });
  }, [projects, query, category, technology]);

  const hasFilters =
    query.trim() !== "" || category !== ALL || technology !== ALL;

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    setTechnology(ALL);
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        role="search"
        aria-label="Filter projects"
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]"
      >
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects or technologies"
            aria-label="Search projects"
            className="pl-9"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Filter by category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={technology} onValueChange={setTechnology}>
          <SelectTrigger aria-label="Filter by technology">
            <SelectValue placeholder="Technology" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All technologies</SelectItem>
            {technologies.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="type-small text-muted-foreground" role="status">
          {filtered.length}{" "}
          {filtered.length === 1 ? "project" : "projects"} found
        </p>
        {hasFilters ? (
          <Button variant="link" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <GlassCard tilt={4}>
          <EmptyState
            icon={SearchX}
            title={projects.length === 0 ? "No projects yet" : "No projects match your filters"}
            description={
              projects.length === 0
                ? "Projects will appear here once they are added."
                : "Try a different search term or clear the filters to see every project."
            }
            action={
              projects.length > 0 && hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </GlassCard>
      )}
    </div>
  );
}
