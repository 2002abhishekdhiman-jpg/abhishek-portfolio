import type { RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { ApiError } from "../utils/api-error";

export type RequestSource = "body" | "query" | "params";

/**
 * Validate and normalize request data with a Zod schema.
 * Parsed data is stored in res.locals.validated[source], so the raw request
 * is never mutated and unknown fields are stripped (mass-assignment guard).
 */
export function validate(
  schema: ZodType,
  source: RequestSource = "body",
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      next(
        ApiError.badRequest(
          "VALIDATION_ERROR",
          "Request validation failed.",
          details,
        ),
      );
      return;
    }

    const current = res.locals.validated ?? {};
    res.locals.validated = { ...current, [source]: result.data };
    next();
  };
}

export function getValidated<T>(res: Response, source: RequestSource): T {
  const values = res.locals.validated as Record<string, unknown> | undefined;
  return values?.[source] as T;
}
