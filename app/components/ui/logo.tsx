import Link from "next/link";
import { cn } from "@/lib/utils";

export type LogoProps = {
  href?: string;
  /** Hide the text wordmark and show only the mark. */
  markOnly?: boolean;
  className?: string;
};

/**
 * Theme-aware logo. All colors come from design tokens, so it adapts to
 * light and dark mode automatically.
 */
export function Logo({ href = "/", markOnly = false, className }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="Abhishek, home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface font-mono text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:border-accent/60"
      >
        A
        <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent" />
      </span>
      {!markOnly ? (
        <span className="text-[0.9375rem] font-semibold tracking-tight text-foreground">
          
        </span>
      ) : null}
    </Link>
  );
}
