export type ErrorDetail = {
  path?: string;
  message: string;
};

/** Error type with a safe message and an HTTP status code. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: ErrorDetail[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: ErrorDetail[],
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(code: string, message: string, details?: ErrorDetail[]) {
    return new ApiError(400, code, message, details);
  }

  static unauthorized(message = "Authentication is required.") {
    return new ApiError(401, "UNAUTHORIZED", message);
  }

  static forbidden(message = "You do not have access to this resource.") {
    return new ApiError(403, "FORBIDDEN", message);
  }

  static notFound(message = "Resource not found.") {
    return new ApiError(404, "NOT_FOUND", message);
  }

  static conflict(message = "The resource already exists.") {
    return new ApiError(409, "CONFLICT", message);
  }

  static tooManyRequests(message = "Too many requests. Please try again later.") {
    return new ApiError(429, "RATE_LIMITED", message);
  }

  static notConfigured(message: string) {
    return new ApiError(503, "AI_NOT_CONFIGURED", message);
  }

  static notImplemented(message = "This endpoint is not implemented yet.") {
    return new ApiError(501, "NOT_IMPLEMENTED", message);
  }

  static internal(message = "Something went wrong.") {
    return new ApiError(500, "INTERNAL_ERROR", message);
  }
}
