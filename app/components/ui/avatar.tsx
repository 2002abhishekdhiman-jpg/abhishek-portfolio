"use client";

import Image from "next/image";
import { useState } from "react";
import { optimizeImageUrl } from "@/lib/image-url";
import { cn } from "@/lib/utils";

const sizeMap = {
  sm: { className: "size-8 text-xs", px: 32 },
  md: { className: "size-10 text-sm", px: 40 },
  lg: { className: "size-14 text-base", px: 56 },
  xl: { className: "size-20 text-xl", px: 80 },
} as const;

export type AvatarSize = keyof typeof sizeMap;

export type AvatarProps = {
  src?: string;
  /** Name of the person. Used for alt text and fallback initials. */
  name: string;
  size?: AvatarSize;
  className?: string;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const { className: sizeClass, px } = sizeMap[size];
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary font-medium text-secondary-foreground select-none",
        sizeClass,
        className,
      )}
    >
      {showImage && src ? (
        <Image
          src={optimizeImageUrl(src, px * 2)}
          alt={name}
          width={px}
          height={px}
          unoptimized
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-label={name} role="img">
          {getInitials(name) || "?"}
        </span>
      )}
    </span>
  );
}
