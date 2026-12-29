import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const widthClasses = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
} as const;

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: keyof typeof widthClasses;
};

export function Container({
  size = "default",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-10",
        widthClasses[size],
        className,
      )}
      {...props}
    />
  );
}
