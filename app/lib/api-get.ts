import { cacheLife } from "next/cache";
import {
  ApiClientError,
  getApiBaseUrl,
  parseJson,
  isEnvelope,
  REQUEST_TIMEOUT_MS,
} from "./api-client";

/**
 * Server-side GET helper. Kept in its own file because cached functions cannot
 * live in a module that Client Components import.
 * - Caches each API path so visited pages open instantly and refreshes are fast.
 *   The browser keeps the page for 1 hour without a request, while the server
 *   refreshes the data in the background about once a minute.
 * - Throws ApiClientError with a safe message when the API is down or refuses.
 * - Returns the "data" field of the standard API envelope.
 */
export async function apiGet<T>(path: string): Promise<T> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 60, expire: 86400 });

  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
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
}
