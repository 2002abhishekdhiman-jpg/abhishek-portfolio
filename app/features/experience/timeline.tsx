import type { EducationEntry, ExperienceEntry } from "@/types/portfolio";

type TimelineItem = {
  id: string;
  title: string;
  subtitle: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary?: string;
  highlights?: string[];
};

export function ExperienceTimeline({
  entries,
}: {
  entries: ExperienceEntry[];
}) {
  const items: TimelineItem[] = entries.map((entry) => ({
    id: entry.id,
    title: entry.role,
    subtitle: entry.organization,
    startDate: entry.startDate,
    endDate: entry.endDate,
    location: entry.location,
    summary: entry.summary,
    highlights: entry.highlights,
  }));

  return <Timeline items={items} />;
}

export function EducationTimeline({
  entries,
}: {
  entries: EducationEntry[];
}) {
  const items: TimelineItem[] = entries.map((entry) => ({
    id: entry.id,
    title: entry.qualification,
    subtitle: entry.institution,
    startDate: entry.startDate,
    endDate: entry.endDate,
    location: entry.location,
    summary: entry.summary,
  }));

  return <Timeline items={items} />;
}

function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative flex flex-col gap-8 border-l border-border pl-6 sm:pl-8">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[1.8125rem] top-1.5 size-2.5 rounded-full border-2 border-background bg-accent sm:-left-[2.3125rem]"
          />
          <p className="type-label text-muted-foreground">
            {item.startDate} – {item.endDate ?? "Present"}
            {item.location ? ` · ${item.location}` : ""}
          </p>
          <h3 className="type-subsection-title mt-2 text-foreground">
            {item.title}
          </h3>
          <p className="type-small text-accent">{item.subtitle}</p>
          {item.summary ? (
            <p className="type-body mt-3 max-w-2xl text-muted-foreground">
              {item.summary}
            </p>
          ) : null}
          {item.highlights && item.highlights.length > 0 ? (
            <ul className="type-body mt-3 list-disc space-y-1.5 pl-5 text-foreground/90 marker:text-accent">
              {item.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
