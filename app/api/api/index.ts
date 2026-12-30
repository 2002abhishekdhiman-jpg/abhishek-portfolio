import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "../app";
import { connectDatabase } from "../config/database";
import { logger } from "../config/logger";

/**
 * Vercel serverless entry point for the Express API.
 * Vercel calls this function for every request (see vercel.json rewrites).
 * The Express app is created once and reused across warm invocations.
 */
const app = createApp();

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error({ error }, "Database connection failed");
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        success: false,
        error: {
          code: "DATABASE_UNAVAILABLE",
          message: "The service is temporarily unavailable.",
        },
      }),
    );
    return;
  }

  (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(
    req,
    res,
  );
}
