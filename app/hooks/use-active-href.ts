"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Returns the current pathname and URL hash.
 * Use it to mark the active navigation link.
 */
export function useActiveHref() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);

  return { pathname, hash };
}

/** True when a link href points to the current path and hash. */
export function isHrefActive(href: string, pathname: string, hash: string) {
  const [path, linkHash] = href.split("#");
  const targetPath = path === "" ? "/" : path;

  if (targetPath === "/") {
    if (pathname !== "/") {
      return false;
    }
    return linkHash ? hash === `#${linkHash}` : hash === "";
  }

  const pathMatches =
    pathname === targetPath || pathname.startsWith(`${targetPath}/`);

  if (!pathMatches) {
    return false;
  }

  if (linkHash) {
    return pathname === targetPath && hash === `#${linkHash}`;
  }

  return true;
}
