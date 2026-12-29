import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SectionHeadingProps = {
  /** Small text above the title, for example "Selected work". */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  /** Optional actions shown to the right on large screens. */
  actions?: ReactNode;
  className?: string;
  id?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  actions,
  className,
  id,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        centered && "sm:flex-col sm:items-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-w-2xl flex-col gap-3",
          centered && "items-center text-center",
        )}
      >
        {eyebrow ? (
          <p className="type-label flex items-center gap-2 text-accent">
            <span aria-hidden="true" className="h-px w-5 bg-accent" />
            {eyebrow}
          </p>
        ) : null}
        <h2 id={id} className="type-section-title text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="type-body text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className={cn("flex shrink-0 items-center gap-3", centered && "justify-center")}>
          {actions}
        </div>
      ) : null}
    </div>
  );
}
