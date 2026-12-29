import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { logger } from "./config/logger";

async function start() {
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, environment: env.NODE_ENV },
      "API server listening",
    );
  });

  let shuttingDown = false;

  async function shutdown(signal: string) {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    logger.info({ signal }, "Shutdown signal received");

    const forceTimer = setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    server.close(async (error) => {
      if (error) {
        logger.error({ error }, "HTTP server close error");
      }
      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        logger.error({ error: disconnectError }, "Database disconnect error");
      }
      process.exit(0);
    });
  }

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });
  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });

  server.on("error", async (error) => {
    logger.error({ error }, "HTTP server error");
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  });
}

start().catch(async (error) => {
  logger.fatal({ error }, "Failed to start API server");
  await disconnectDatabase().catch(() => undefined);
  process.exit(1);
});
