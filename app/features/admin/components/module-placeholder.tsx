import type { LucideIcon } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export function AdminModulePlaceholder({
  icon: Icon,
  title,
  note,
}: {
  icon: LucideIcon;
  title: string;
  note?: string;
}) {
  return (
            <GlassCard contentClassName="flex flex-col items-center justify-center gap-3 border-dashed px-6 py-14 text-center" tilt={4}>
      <span className="flex size-11 items-center justify-center rounded-full border border-border bg-secondary/60 text-accent">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="type-subsection-title text-foreground">{title}</h2>
      <p className="type-small mx-auto max-w-md text-muted-foreground">
        The backend API for this module is ready. Management forms and lists
        will be connected in a later chunk.
      </p>
      {note ? (
        <p className="type-small mx-auto max-w-md text-muted-foreground">
          {note}
        </p>
      ) : null}
    </GlassCard>
  );
}
