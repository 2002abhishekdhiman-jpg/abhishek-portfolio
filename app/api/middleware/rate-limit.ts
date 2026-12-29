import { rateLimit } from "express-rate-limit";

const rateLimitOptions = {
  standardHeaders: "draft-8" as const,
  legacyHeaders: false,
};

/** General limit for the whole /api prefix. */
export const apiRateLimiter = rateLimit({
  ...rateLimitOptions,
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please try again later.",
    },
  },
});

/** Stricter limit for contact form submissions. */
export const contactRateLimiter = rateLimit({
  ...rateLimitOptions,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many messages. Please try again later.",
    },
  },
});

/** Strict limit for login attempts. */
export const authRateLimiter = rateLimit({
  ...rateLimitOptions,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many login attempts. Please try again later.",
    },
  },
});

/** Limit for analytics events. */
export const analyticsRateLimiter = rateLimit({
  ...rateLimitOptions,
  windowMs: 60 * 1000,
  limit: 60,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many analytics events. Please slow down.",
    },
  },
});

/** Limit for GitHub API proxy. */
export const githubRateLimiter = rateLimit({
  ...rateLimitOptions,
  windowMs: 60 * 1000,
  limit: 30,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many GitHub requests. Please try again later.",
    },
  },
});
