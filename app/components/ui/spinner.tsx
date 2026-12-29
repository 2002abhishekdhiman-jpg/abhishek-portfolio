import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type SpinnerProps = {
  size?: "sm" | "md" | "lg";
  /** Text for screen readers. */
  label?: string;
  className?: string;
};

const sizeClasses = {
  sm: "size-4",
  md: "size-5",
  lg: "size-8",
} as const;

export function Spinner({
  size = "md",
  label = "Loading",
  className,
}: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center justify-center">
      <Loader2
        aria-hidden="true"
        className={cn("animate-spin text-muted-foreground", sizeClasses[size], className)}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
