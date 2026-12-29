"use client";

import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight } from "lucide-react";
import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef, type ComponentRef } from "react";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/animations/gsap";

export const DropdownMenu = DropdownPrimitive.Root;
export const DropdownMenuTrigger = DropdownPrimitive.Trigger;
export const DropdownMenuGroup = DropdownPrimitive.Group;
export const DropdownMenuRadioGroup = DropdownPrimitive.RadioGroup;
export const DropdownMenuSub = DropdownPrimitive.Sub;

export const DropdownMenuContent = forwardRef<
  ComponentRef<typeof DropdownPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.Content>
>(function DropdownMenuContent({ className, sideOffset = 6, ...props }, ref) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = innerRef.current;
    if (!node || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(node, { opacity: 0, y: -8, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "power2.out" });
      const items = node.querySelectorAll("[role='menuitem'], [data-radix-collection-item]");
      if (items.length) {
        gsap.fromTo(items, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.15, stagger: 0.05, ease: "power2.out" });
      }
    });
    return () => ctx.revert();
  }, []);

  const setRef = (node: HTMLDivElement | null) => {
    innerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        ref={setRef}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-48 overflow-hidden rounded-lg border border-border bg-surface-elevated p-1 text-foreground shadow-xl",
          "data-[state=open]:animate-fade-in",
          className,
        )}
        {...props}
      />
    </DropdownPrimitive.Portal>
  );
});

const itemClasses =
  "relative flex w-full cursor-default select-none items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none transition-colors focus:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const DropdownMenuItem = forwardRef<
  ComponentRef<typeof DropdownPrimitive.Item>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.Item>
>(function DropdownMenuItem({ className, ...props }, ref) {
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, { scale: 0.95, duration: 0.1, ease: "power1.in" });
    const timeout = setTimeout(() => {
      gsap.to(e.currentTarget, { scale: 1, duration: 0.15, ease: "power1.out" });
    }, 100);
    (e.currentTarget as any)._gsapAnimId = timeout;
  };
  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const timeout = (e.currentTarget as any)._gsapAnimId;
    if (timeout) {
      clearTimeout(timeout);
      delete (e.currentTarget as any)._gsapAnimId;
      gsap.to(e.currentTarget, { scale: 1, duration: 0.15, ease: "power1.out" });
    }
  };
  return (
    <DropdownPrimitive.Item
      ref={ref}
      className={cn(itemClasses, className)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      {...props}
    />
  );
});

export const DropdownMenuRadioItem = forwardRef<
  ComponentRef<typeof DropdownPrimitive.RadioItem>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.RadioItem>
>(function DropdownMenuRadioItem({ className, children, ...props }, ref) {
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, { scale: 0.95, duration: 0.1, ease: "power1.in" });
    const timeout = setTimeout(() => {
      gsap.to(e.currentTarget, { scale: 1, duration: 0.15, ease: "power1.out" });
    }, 100);
    (e.currentTarget as any)._gsapAnimId = timeout;
  };
  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const timeout = (e.currentTarget as any)._gsapAnimId;
    if (timeout) {
      clearTimeout(timeout);
      delete (e.currentTarget as any)._gsapAnimId;
      gsap.to(e.currentTarget, { scale: 1, duration: 0.15, ease: "power1.out" });
    }
  };
  return (
    <DropdownPrimitive.RadioItem
      ref={ref}
      className={cn(itemClasses, "pl-8", className)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      {...props}
    >
      <span className="absolute left-2.5 flex size-4 items-center justify-center">
        <DropdownPrimitive.ItemIndicator>
          <Check aria-hidden="true" className="size-4 text-accent" />
        </DropdownPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownPrimitive.RadioItem>
  );
});

export const DropdownMenuSubTrigger = forwardRef<
  ComponentRef<typeof DropdownPrimitive.SubTrigger>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.SubTrigger>
>(function DropdownMenuSubTrigger({ className, children, ...props }, ref) {
  return (
    <DropdownPrimitive.SubTrigger
      ref={ref}
      className={cn(itemClasses, "data-[state=open]:bg-secondary", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ml-auto size-4" />
    </DropdownPrimitive.SubTrigger>
  );
});

export const DropdownMenuSubContent = forwardRef<
  ComponentRef<typeof DropdownPrimitive.SubContent>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.SubContent>
>(function DropdownMenuSubContent({ className, ...props }, ref) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = innerRef.current;
    if (!node || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(node, { opacity: 0, y: -8, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "power2.out" });
      const items = node.querySelectorAll("[role='menuitem'], [data-radix-collection-item]");
      if (items.length) {
        gsap.fromTo(items, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.15, stagger: 0.05, ease: "power2.out" });
      }
    });
    return () => ctx.revert();
  }, []);

  const setRef = (node: HTMLDivElement | null) => {
    innerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.SubContent
        ref={setRef}
        className={cn(
          "z-50 min-w-40 overflow-hidden rounded-lg border border-border bg-surface-elevated p-1 text-foreground shadow-xl data-[state=open]:animate-fade-in",
          className,
        )}
        {...props}
      />
    </DropdownPrimitive.Portal>
  );
});

export function DropdownMenuLabel({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn("type-label px-2.5 py-1.5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export const DropdownMenuSeparator = forwardRef<
  ComponentRef<typeof DropdownPrimitive.Separator>,
  ComponentPropsWithoutRef<typeof DropdownPrimitive.Separator>
>(function DropdownMenuSeparator({ className, ...props }, ref) {
  return (
    <DropdownPrimitive.Separator
      ref={ref}
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
});