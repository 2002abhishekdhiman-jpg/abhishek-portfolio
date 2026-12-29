"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { MobileMenu } from "./mobile-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type MobileNavProps = {
  links?: NavLink[];
  className?: string;
};

export function MobileNav({ links, className }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton
        label="Open menu"
        variant="ghost"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn("md:hidden", className)}
      >
        <Menu aria-hidden="true" className="size-5" />
      </IconButton>
      <MobileMenu open={open} onOpenChange={setOpen} links={links} />
    </>
  );
}
