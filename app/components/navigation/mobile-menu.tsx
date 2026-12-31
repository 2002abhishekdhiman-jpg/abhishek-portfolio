"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { ContactCta } from "./contact-cta";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { Logo } from "@/components/ui/logo";
import { Separator } from "@/components/ui/separator";
import { isHrefActive, useActiveHref } from "@/hooks/use-active-href";
import { allRoutes, type NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type MobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links?: NavLink[];
};

export function MobileMenu({
  open,
  onOpenChange,
  links = allRoutes,
}: MobileMenuProps) {
  const { pathname, hash } = useActiveHref();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className={cn(
          "left-auto right-0 top-0 h-dvh max-h-dvh w-[min(22rem,85vw)] max-w-none translate-x-0 translate-y-0 gap-0 rounded-none rounded-l-xl border-y-0 border-r-0 p-0",
        )}
      >
        <DialogTitle className="sr-only">Site menu</DialogTitle>
        <DialogDescription className="sr-only">
          Navigate the site and change the color theme.
        </DialogDescription>

        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <Logo />
          <DialogClose asChild>
            <IconButton label="Close menu">
              <X aria-hidden="true" className="size-5" />
            </IconButton>
          </DialogClose>
        </div>

        <nav aria-label="Primary mobile" className="flex-1 overflow-y-auto p-5">
          <ul className="flex flex-col gap-1">
            {links.map((link) => {
              if (link.children) {
                return (
                  <li key={link.label} className="flex flex-col gap-1">
                    <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {link.label}
                    </p>
                    {link.children.map((child) => {
                      const childActive = isHrefActive(child.href, pathname, hash);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => onOpenChange(false)}
                          aria-current={childActive ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-lg px-3 py-3 pl-6 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            childActive
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                          )}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </li>
                );
              }
              const active = isHrefActive(link.href, pathname, hash);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => onOpenChange(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {link.label}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-accent"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border p-5">
          <Separator className="mb-4" />
          <ContactCta className="w-full" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
