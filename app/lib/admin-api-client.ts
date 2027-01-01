import { ApiClientError, getApiBaseUrl } from "@/lib/api-client";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type AdminApiResult<T> = {
  data: T;
  meta?: PaginationMeta;
};

export type AdminAsset = {
  url: string;
  publicId: string;
  provider: "local" | "cloudinary";
  resourceType: "image" | "raw";
  bytes: number;
  mimeType: string;
  originalName: string;
};

function readCookie(name: string): string {
  if (typeof document === "undefined") {
    return "";
  }
  const prefix = `${name}=`;
  const found = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix));
  return found ? decodeURIComponent(found.slice(prefix.length)) : "";
}

async function parseEnvelope(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function envelopeError(
  body: unknown,
  status: number,
  fallback: string,
): ApiClientError {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof (body as { error?: { message?: unknown } }).error?.message === "string"
  ) {
    const error = (body as { error: { message: string; code?: string; details?: { path?: string; message: string }[] } }).error;
    return new ApiClientError(error.message, {
      status,
      code: error.code,
      details: error.details,
    });
  }
  return new ApiClientError(fallback, { status });
}

async function refreshSession(): Promise<boolean> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    return response.ok;
  } catch {
    return false;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

async function rawRequest(
  path: string,
  options: RequestOptions,
): Promise<Response> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (method !== "GET") {
    const csrfToken = readCookie("csrf_token");
    if (csrfToken) {
      headers["X-CSRF-Token"] = csrfToken;
    }
  }

  try {
    return await fetch(
      `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`,
      {
        method,
        credentials: "include",
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      },
    );
  } catch {
    throw new ApiClientError(
      "The server is not reachable right now. Please try again.",
      { code: "API_UNAVAILABLE" },
    );
  }
}

/**
 * Authenticated admin API request from the browser.
 * Uses httpOnly cookies (never localStorage). Sends the CSRF header on writes.
 * On 401 it tries one silent refresh, then retries the request once.
 */
export async function adminApi<T>(
  path: string,
  options: RequestOptions = {},
): Promise<AdminApiResult<T>> {
  // Never retry these with a refresh call. "/auth/me" can still use the
  // silent refresh so an expired access token does not log the admin out.
  const skipRefresh =
    path === "/auth/login" ||
    path === "/auth/refresh" ||
    path === "/auth/logout";
  let response = await rawRequest(path, options);

  if (response.status === 401 && !skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await rawRequest(path, options);
    }
  }

  const body = await parseEnvelope(response);

  if (!response.ok) {
    throw envelopeError(
      body,
      response.status,
      "The request could not be completed. Please try again.",
    );
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    (body as { success: unknown }).success === true
  ) {
    const envelope = body as unknown as { data: T; meta?: PaginationMeta };
    return { data: envelope.data, meta: envelope.meta };
  }

  throw new ApiClientError("The server returned an invalid response.", {
    status: response.status,
    code: "INVALID_RESPONSE",
  });
}

/**
 * Multipart file upload with progress, using the same cookie + CSRF auth.
 * Returns the stored asset metadata.
 */
export function adminUpload(
  path: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<AdminAsset> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new ApiClientError("Uploads are only available in the browser."));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`,
    );
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");
    const csrfToken = readCookie("csrf_token");
    if (csrfToken) {
      xhr.setRequestHeader("X-CSRF-Token", csrfToken);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onerror = () => {
      reject(
        new ApiClientError(
          "The upload failed. Check your connection and try again.",
          { code: "UPLOAD_FAILED" },
        ),
      );
    };

    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = null;
      }

      const envelope = body as
        | { success?: boolean; data?: AdminAsset; error?: { message?: string; code?: string } }
        | null;

      if (xhr.status >= 200 && xhr.status < 300 && envelope?.success && envelope.data) {
        onProgress?.(100);
        resolve(envelope.data);
        return;
      }

      const message = envelope?.error?.message ?? "The file could not be uploaded.";
      reject(
        new ApiClientError(message, {
          status: xhr.status,
          code: envelope?.error?.code ?? "UPLOAD_FAILED",
        }),
      );
    };

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

/** Delete an uploaded asset that is no longer used. */
export async function deleteAdminAsset(asset: {
  publicId: string;
  provider?: "local" | "cloudinary";
  resourceType?: "image" | "raw";
}) {
  return adminApi<{ deleted: boolean }>("/admin/uploads", {
    method: "DELETE",
    body: asset,
  });
}
