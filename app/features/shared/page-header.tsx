import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
};

/** Shared page hero used by every inner page. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn("border-b border-border bg-surface/30", className)}>
      <Container className="flex flex-col gap-5 py-14 lg:py-20">
        <p className="type-label flex items-center gap-2 text-accent">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          {eyebrow}
        </p>
        <h1 className="type-page-title max-w-3xl text-foreground">{title}</h1>
        {description ? (
          <p className="type-body-lg max-w-2xl text-muted-foreground">
            {description}
          </p>
        ) : null}
        {children}
      </Container>
    </section>
  );
}
