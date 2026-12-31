import { findTechByKey, findTechByName } from "@/lib/tech-catalog";
import { cn } from "@/lib/utils";

export function TechIcon({
  logo,
  name,
  className,
}: {
  logo?: string | null;
  name?: string | null;
  className?: string;
}) {
  const item = findTechByKey(logo) ?? findTechByName(name);

  if (!item) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-xs font-semibold uppercase text-muted-foreground",
          className,
        )}
      >
        {(name ?? "?").trim().slice(0, 1) || "?"}
      </span>
    );
  }

  const Icon = item.icon;
  return <Icon className={cn("size-8 shrink-0", item.colorClass, className)} />;
}
