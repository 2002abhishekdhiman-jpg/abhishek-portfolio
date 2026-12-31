import { cache } from "react";

export type ApiErrorBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { path?: string; message: string }[];
  };
};

export type ApiSuccessBody<T> = {
  success: true;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type ApiEnvelope<T> = ApiSuccessBody<T> | ApiErrorBody;

export class ApiClientError extends Error {
  readonly status?: number;
  readonly code: string;

  constructor(message: string, options: { status?: number; code?: string } = {}) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? "API_ERROR";
  }
}

/** Default backend port. Keep in sync with PORT in the root .env file. */
const DEFAULT_API_URL = "http://localhost:5000/api";
const REQUEST_TIMEOUT_MS = 10_000;

function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

/**
 * Base URL for the Express API.
 * - Browser: uses NEXT_PUBLIC_API_URL when set. Otherwise, outside local
 *   development it uses the same-origin /api-proxy rewrite, so auth cookies
 *   stay first-party and no public env var is required.
 * - Server: uses BACKEND_URL (private) when set, else NEXT_PUBLIC_API_URL,
 *   else the local backend.
 */
export function getApiBaseUrl() {
  const explicit = process.env.NEXT_PUBLIC_API_URL
    ? stripTrailingSlash(process.env.NEXT_PUBLIC_API_URL)
    : "";

  if (typeof window !== "undefined") {
    if (explicit) {
      return explicit;
    }
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return "/api-proxy";
    }
    return DEFAULT_API_URL;
  }

  const backend = (process.env.BACKEND_URL || "").replace(/\/+$/, "");
  if (backend) {
    return `${backend}/api`;
  }
  return explicit || DEFAULT_API_URL;
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isEnvelope(body: unknown): body is ApiEnvelope<unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    typeof (body as { success: unknown }).success === "boolean"
  );
}

/**
 * Server-side GET helper.
 * - Never caches data (portfolio content should be fresh).
 * - Throws ApiClientError with a safe message when the API is down or refuses.
 * - Returns the "data" field of the standard API envelope.
 */
export const apiGet = cache(async function apiGet<T>(path: string): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new ApiClientError(
      "The portfolio service is not reachable right now. Please try again.",
      { code: "API_UNAVAILABLE" },
    );
  }

  const body = await parseJson(response);

  if (isEnvelope(body) && body.success) {
    return body.data as T;
  }

  if (isEnvelope(body) && !body.success) {
    throw new ApiClientError(body.error.message, {
      status: response.status,
      code: body.error.code,
    });
  }

  throw new ApiClientError("The portfolio service returned an invalid response.", {
    status: response.status,
    code: "INVALID_RESPONSE",
  });
});
