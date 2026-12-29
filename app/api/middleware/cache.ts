import type { Request, Response, NextFunction } from "express";

/**
 * Cache middleware for GET requests.
 * Sets client-side caching headers. Conditional (304) handling is left to
 * Express/HTTP defaults; we do not fabricate ETags from timestamps.
 */
export function apiCache(ttlSeconds = 60, enabled = true) {
  if (!enabled) {
    return (_req: Request, _res: Response, _next: NextFunction) => _next();
  }

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET") {
      return next();
    }

    const ttl = ttlSeconds * 1000;
    res.setHeader(
      "Cache-Control",
      `public, max-age=${ttlSeconds}, stale-while-revalidate=${Math.floor(ttlSeconds / 2)}`,
    );
    res.setHeader("Vary", "Authorization, Accept");

    next();
  };
}