"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { isHrefActive, useActiveHref } from "@/hooks/use-active-href";
import { navLinks, type NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type DesktopNavProps = {
  links?: NavLink[];
  className?: string;
};

const linkClassName =
  "relative inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function DesktopNav({ links = navLinks, className }: DesktopNavProps) {
  const { pathname, hash } = useActiveHref();

  return (
    <nav aria-label="Primary" className={cn("hidden md:block", className)}>
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const active = link.children
            ? link.children.some((child) => isHrefActive(child.href, pathname, hash))
            : isHrefActive(link.href, pathname, hash);

          if (link.children) {
            return (
              <li key={link.label} className="group relative">
                {/* A span, not a button: browser extensions add extra
                    attributes to real buttons and break hydration. */}
                <span
                  tabIndex={0}
                  aria-haspopup="menu"
                  className={cn(
                    linkClassName,
                    "cursor-default",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {link.label}
                  <ChevronDown
                    aria-hidden="true"
                    className="ml-1 size-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                  />
                </span>
                <div className="pointer-events-none absolute left-0 top-full z-50 translate-y-2 scale-95 pt-2 opacity-0 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100">
                  <div
                    role="menu"
                    className="min-w-44 rounded-xl border border-border bg-surface/95 p-1.5 shadow-lg backdrop-blur-md"
                  >
                    {link.children.map((child) => {
                      const childActive = isHrefActive(child.href, pathname, hash);
                      return (
                        <Link
                          key={child.href}
                          role="menuitem"
                          href={child.href}
                          aria-current={childActive ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            childActive
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                          )}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          }

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  linkClassName,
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
