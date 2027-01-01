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
  readonly details?: { path?: string; message: string }[];

  constructor(message: string, options: { status?: number; code?: string; details?: { path?: string; message: string }[] } = {}) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? "API_ERROR";
    this.details = options.details;
  }
}

/** Default backend port. Keep in sync with PORT in the root .env file. */
const DEFAULT_API_URL = "http://localhost:5000/api";
export const REQUEST_TIMEOUT_MS = 10_000;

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

export async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function isEnvelope(body: unknown): body is ApiEnvelope<unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    typeof (body as { success: unknown }).success === "boolean"
  );
}
