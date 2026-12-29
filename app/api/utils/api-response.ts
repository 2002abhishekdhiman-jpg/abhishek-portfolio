import type { Response } from "express";
import type { PaginationMeta } from "../types/common";

export type SuccessEnvelope<T> = {
  success: true;
  data: T;
  meta?: PaginationMeta;
};

export type ErrorEnvelope = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { path?: string; message: string }[];
  };
};

/** Send a consistent success response. */
export function sendSuccess<T>(
  res: Response,
  data: T,
  options: { status?: number; meta?: PaginationMeta } = {},
) {
  const body: SuccessEnvelope<T> = { success: true, data };
  if (options.meta) {
    body.meta = options.meta;
  }
  return res.status(options.status ?? 200).json(body);
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  meta: PaginationMeta,
) {
  return sendSuccess(res, data, { meta });
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: { path?: string; message: string }[],
) {
  const body: ErrorEnvelope = {
    success: false,
    error: { code, message, ...(details ? { details } : {}) },
  };
  return res.status(status).json(body);
}
