import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type LogoProps = {
  href?: string;
  /** Hide the text wordmark and show only the mark. */
  markOnly?: boolean;
  className?: string;
  /** Profile name. Used for the fallback initials when no image exists. */
  name?: string;
  /** Profile image shown in the logo mark. */
  imageUrl?: string;
};

/**
 * Theme-aware logo. All colors come from design tokens, so it adapts to
 * light and dark mode automatically.
 */
export function Logo({
  href = "/",
  markOnly = false,
  className,
  name = "Abhishek Dhiman",
  imageUrl,
}: LogoProps) {
  const hasImage = Boolean(imageUrl);

  return (
    <Link
      href={href}
      aria-label={`${name}, home`}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex shrink-0">
        <Avatar
          src={imageUrl}
          name={name}
          size="sm"
          className={cn(
            "rounded-lg bg-surface text-[0.6875rem] font-semibold tracking-tight text-foreground transition-colors group-hover:border-accent/60",
            hasImage && "border-0",
          )}
        />
        {!hasImage ? (
          <span className="absolute right-1 top-1 size-1.5 rounded-full bg-accent" />
        ) : null}
      </span>
      {!markOnly ? (
        <span className="text-[0.9375rem] font-semibold tracking-tight text-foreground" />
      ) : null}
    </Link>
  );
}
