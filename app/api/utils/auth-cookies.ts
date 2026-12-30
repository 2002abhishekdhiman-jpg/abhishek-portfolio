import { randomBytes } from "node:crypto";
import type { CookieOptions, Response } from "express";
import { env } from "../config/env";
import { parseDurationToMs } from "./tokens";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const CSRF_COOKIE = "csrf_token";

// Use "/" because in production the browser calls auth routes through the
// frontend proxy ("/api-proxy/auth/*"), so a cookie scoped to "/api/auth"
// would never be sent to the refresh endpoint.
const REFRESH_PATH = "/";

function baseCookieOptions(): CookieOptions {
  return {
    secure: env.isProduction || env.COOKIE_SECURE,
    // In production the frontend and API can be on different domains,
    // so cookies must be sent on cross-site requests.
    sameSite: env.isProduction ? "none" : "lax",
    domain: env.COOKIE_DOMAIN || undefined,
  };
}

export function generateCsrfToken(): string {
  return randomBytes(32).toString("hex");
}

/** Set httpOnly auth cookies plus a readable CSRF cookie. */
export function setAuthCookies(
  res: Response,
  tokens: { accessToken: string; refreshToken: string; csrfToken: string },
) {
  const base = baseCookieOptions();
  const accessMaxAge = parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN);
  const refreshMaxAge = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);

  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    httpOnly: true,
    path: "/",
    maxAge: accessMaxAge,
  });

  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    httpOnly: true,
    path: REFRESH_PATH,
    maxAge: refreshMaxAge,
  });

  // Readable by the frontend so it can send the CSRF header.
  res.cookie(CSRF_COOKIE, tokens.csrfToken, {
    ...base,
    httpOnly: false,
    path: "/",
    maxAge: refreshMaxAge,
  });
}

/** Clear all auth cookies, including expired or invalid sessions. */
export function clearAuthCookies(res: Response) {
  const base = baseCookieOptions();

  res.clearCookie(ACCESS_COOKIE, { ...base, httpOnly: true, path: "/" });
  res.clearCookie(REFRESH_COOKIE, {
    ...base,
    httpOnly: true,
    path: REFRESH_PATH,
  });
  res.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: "/" });
}
