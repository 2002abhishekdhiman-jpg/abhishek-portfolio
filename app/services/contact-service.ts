import { getApiBaseUrl } from "@/lib/api-client";
import { ApiClientError } from "@/lib/api-client";
import { ServiceUnavailableError, type ContactService } from "./contracts";

/**
 * Sends a contact message to the Express API.
 * The API saves it in MongoDB. It never fakes a successful submission.
 */
export const httpContactService: ContactService = {
  async sendMessage(payload) {
    const baseUrl = getApiBaseUrl();

    let response: Response;

    try {
      response = await fetch(`${baseUrl}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15_000),
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "TimeoutError") {
        throw new ServiceUnavailableError(
          "The request took too long. Please try again.",
        );
      }
      throw new ServiceUnavailableError(
        "Could not reach the server. Check your connection and try again.",
      );
    }

    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (response.ok) {
      return;
    }

    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof (body as { error?: { message?: unknown } }).error?.message === "string"
    ) {
      throw new ServiceUnavailableError(
        (body as { error: { message: string } }).error.message,
      );
    }

    if (response.status === 429) {
      throw new ApiClientError("Too many messages. Please try again later.", {
        status: 429,
        code: "RATE_LIMITED",
      });
    }

    throw new ServiceUnavailableError(
      "The message could not be sent right now. Please try again later.",
    );
  },
};
