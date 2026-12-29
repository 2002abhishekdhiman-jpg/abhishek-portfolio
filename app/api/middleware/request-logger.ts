import { randomUUID } from "node:crypto";
import pinoHttp from "pino-http";
import { logger } from "../config/logger";

/** Request logging with a correlation id. Health checks are not logged. */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const header = req.headers["x-request-id"];
    const id =
      typeof header === "string" && header.length > 0 && header.length <= 100
        ? header
        : randomUUID();
    res.setHeader("x-request-id", id);
    return id;
  },
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) {
      return "error";
    }
    if (res.statusCode >= 400) {
      return "warn";
    }
    return "info";
  },
  autoLogging: {
    ignore: (req) => req.url === "/api/health",
  },
});
