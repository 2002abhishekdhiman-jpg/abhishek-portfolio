"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import TileTransition, { type TileTransitionHandle } from "@/components/ui/tile-transition";
import { allRoutes } from "@/lib/navigation";

const subscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const transitionRef = useRef<TileTransitionHandle>(null);
  const pendingPathRef = useRef<string | null>(null);
  const resolveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (pendingPathRef.current && pendingPathRef.current === pathname) {
      resolveRef.current?.();
      resolveRef.current = null;
      pendingPathRef.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const nextPath = (href.split("?")[0] as string).split("#")[0] as string;
      if (nextPath === pathname) return;

      event.preventDefault();
      const x = event.clientX;
      const y = event.clientY;
      const routeLabel = allRoutes.find((route) => route.href === nextPath)?.label;
      const label = anchor.textContent?.trim() || routeLabel || nextPath;

      const swap = async () => {
        pendingPathRef.current = nextPath;
        router.push(href);
        await new Promise<void>((resolve) => {
          resolveRef.current = resolve;
          // Fallback if the route does not change the pathname.
          window.setTimeout(() => {
            if (resolveRef.current === resolve) {
              resolveRef.current = null;
              pendingPathRef.current = null;
              resolve();
            }
          }, 1200);
        });
      };

      void transitionRef.current?.run(swap, { x, y, label });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname, router]);

  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  const isLight = mounted && resolvedTheme === "light";
  const tileColor = isLight ? "#f4f4f5" : "#151515";
  const labelColor = isLight ? "#09090b" : "#ffffff";

  return (
    <TileTransition
      ref={transitionRef}
      tiles={12}
      duration={520}
      color={tileColor}
      labelColor={labelColor}
    />
  );
}
