import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "./logger";

mongoose.set("strictQuery", true);

const stateNames: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on("error", (error) => {
    logger.error({ error }, "MongoDB connection error");
  });
  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });
  mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB reconnected");
  });
}

/** Connect Mongoose to MongoDB. Fails fast with a clear error. */
export async function connectDatabase(
  uri: string = env.MONGODB_URI,
): Promise<typeof mongoose> {
  registerConnectionListeners();

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  // Another request already started connecting (common on serverless).
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return mongoose;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    maxPoolSize: 10,
  });

  logger.info({ database: mongoose.connection.name }, "MongoDB connected");
  return mongoose;
}

/** Close the connection cleanly. Safe to call more than once. */
export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("MongoDB connection closed");
  }
}

export function getDatabaseState(): string {
  return stateNames[mongoose.connection.readyState] ?? "unknown";
}

export async function pingDatabase(): Promise<boolean> {
  if (!mongoose.connection.db) {
    return false;
  }
  try {
    await mongoose.connection.db.admin().ping();
    return true;
  } catch {
    return false;
  }
}
