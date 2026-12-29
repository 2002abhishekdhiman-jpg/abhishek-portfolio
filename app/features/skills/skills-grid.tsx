import { Badge } from "@/components/ui/badge";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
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
            <ul className="flex flex-wrap gap-2" aria-label={`${category.title} skills`}>
              {category.skills.map((skill) => (
                <li key={skill}>
                  <Badge variant="secondary">{skill}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </GlassCard>
      ))}
    </div>
  );
}
