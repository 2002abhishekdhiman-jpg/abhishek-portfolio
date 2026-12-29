import type { RequestHandler } from "express";
import { ApiError } from "../utils/api-error";
import { requireAuth, requireCsrf, requirePermission, requireRole } from "./auth";

export { requireAuth, requireCsrf, requirePermission, requireRole };

/** Admin-only guard kept for simple admin-only routes. */
export const requireAdmin: RequestHandler = (req, res, next) => {
  requireAuth(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }
    if (req.authUser?.role !== "admin") {
      next(ApiError.forbidden("You do not have permission to access this resource."));
      return;
    }
    next();
  });
};
