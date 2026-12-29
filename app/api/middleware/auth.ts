import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { hasPermission, type Permission } from "../config/permissions";
import { UserModel } from "../modules/users/model";
import type { AdminRole } from "../types/common";
import { ApiError } from "../utils/api-error";
import { ACCESS_COOKIE, CSRF_COOKIE } from "../utils/auth-cookies";
import { verifyAccessToken } from "../utils/tokens";

/**
 * Verify the access token cookie, load the user, and check that the session
 * is still valid (active account and matching token version).
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies?.[ACCESS_COOKIE];
    if (typeof token !== "string" || token.length === 0) {
      next(ApiError.unauthorized("Authentication is required."));
      return;
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      next(
        ApiError.unauthorized(
          "Your session is invalid or has expired. Please sign in again.",
        ),
      );
      return;
    }

    const user = await UserModel.findById(payload.sub)
      .select("_id email name role isActive tokenVersion")
      .lean()
      .exec();

    if (
      !user ||
      !user.isActive ||
      (user.tokenVersion ?? 0) !== payload.tv ||
      (user.role !== "admin" && user.role !== "editor")
    ) {
      next(
        ApiError.unauthorized(
          "Your session is no longer valid. Please sign in again.",
        ),
      );
      return;
    }

    req.authUser = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role as AdminRole,
      tokenVersion: user.tokenVersion ?? 0,
    };
    next();
  } catch (error) {
    next(error);
  }
};

/** Check a permission for the authenticated user. Requires requireAuth first. */
export function requirePermission(permission: Permission): RequestHandler {
  return (req, _res, next) => {
    const user = req.authUser;
    if (!user) {
      next(ApiError.unauthorized());
      return;
    }
    if (!hasPermission(user.role, permission)) {
      next(
        ApiError.forbidden(
          "You do not have permission to access this resource.",
        ),
      );
      return;
    }
    next();
  };
}

/** Require a specific role. Requires requireAuth first. */
export function requireRole(...roles: AdminRole[]): RequestHandler {
  return (req, _res, next) => {
    const user = req.authUser;
    if (!user) {
      next(ApiError.unauthorized());
      return;
    }
    if (!roles.includes(user.role)) {
      next(ApiError.forbidden("You do not have permission to access this resource."));
      return;
    }
    next();
  };
}

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

/**
 * Double-submit CSRF check. State-changing requests must send the readable
 * csrf_token cookie value in the X-CSRF-Token header.
 */
export const requireCsrf: RequestHandler = (req, _res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("x-csrf-token");

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string" ||
    cookieToken.length === 0 ||
    headerToken.length === 0 ||
    !safeEqual(cookieToken, headerToken)
  ) {
    next(
      new ApiError(
        403,
        "CSRF_INVALID",
        "The request could not be verified. Refresh the page and try again.",
      ),
    );
    return;
  }

  next();
};
