import pino from "pino";
import { env } from "./env";

/** Centralized structured logger. Secrets are redacted. */
export const logger = pino({
  level: env.isTest ? "silent" : env.LOG_LEVEL,
  base: { service: "abhishek-api" },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "password",
      "*.password",
      "*.passwordHash",
      "email",
      "*.email",
      "name",
      "*.name",
      "message",
      "*.message",
    ],
    censor: "[REDACTED]",
  },
});
