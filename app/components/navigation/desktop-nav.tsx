"use client";

import Link from "next/link";
import { isHrefActive, useActiveHref } from "@/hooks/use-active-href";
import { navLinks, type NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type DesktopNavProps = {
  links?: NavLink[];
  className?: string;
};

export function DesktopNav({ links = navLinks, className }: DesktopNavProps) {
  const { pathname, hash } = useActiveHref();

  return (
    <nav aria-label="Primary" className={cn("hidden md:block", className)}>
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const active = isHrefActive(link.href, pathname, hash);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-0.5 h-px bg-accent"
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
