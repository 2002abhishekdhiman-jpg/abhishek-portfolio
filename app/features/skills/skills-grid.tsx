import { Badge } from "@/components/ui/badge";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { TechIcon } from "@/components/ui/tech-icon";
import type { SkillCategory } from "@/types/portfolio";

export function SkillsGrid({
  categories,
}: {
  categories: SkillCategory[];
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => (
        <GlassCard key={category.id} contentClassName="flex h-full flex-col" tilt={6}>
          <CardHeader className="flex-1">
            <div className="flex items-start justify-between gap-3">
              <span className="type-label text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              {category.isDemo ? (
                <Badge variant="warning">Sample list</Badge>
              ) : null}
            </div>
            <CardTitle>{category.title}</CardTitle>
            <p className="type-small text-muted-foreground">
              {category.description}
            </p>
          </CardHeader>
          <CardContent className="border-t border-border pt-5">
            <ul className="flex flex-col gap-2.5" aria-label={`${category.title} skills`}>
              {category.skills.map((skill) => (
                <li
                  key={skill.id}
                  className="flex items-center gap-3 rounded-lg border border-border/60 bg-surface/40 px-3 py-2"
                >
                  <TechIcon
                    logo={skill.logo}
                    name={skill.name}
                    className="size-6 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="type-small font-medium text-foreground">
                      {skill.name}
                    </p>
                    {skill.description ? (
                      <p className="type-small text-muted-foreground">
                        {skill.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </GlassCard>
      ))}
    </div>
  );
}
