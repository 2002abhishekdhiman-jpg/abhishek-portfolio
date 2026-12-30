import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

/**
 * Load the root ".env" file. The scripts run with app/api as the current
 * directory, so the repository root is two levels up. Extra candidates make
 * direct node invocations from other directories work too.
 */
const envCandidates = [
  path.resolve(process.cwd(), "../../.env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(__dirname, "../../../.env"),
  path.resolve(__dirname, "../../../../.env"),
];

for (const candidate of envCandidates) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate, quiet: true });
    break;
  }
}

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: z.string().trim().min(1, "MONGODB_URI is required"),
    CORS_ORIGIN: z.string().default("http://localhost:3000"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    JWT_ACCESS_SECRET: z.string().min(16).optional(),
    JWT_REFRESH_SECRET: z.string().min(16).optional(),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
    JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
    COOKIE_DOMAIN: z.string().optional(),
    COOKIE_SECURE: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    // Used only by the create-admin script.
    ADMIN_EMAIL: z.string().trim().min(3).max(254).optional(),
    ADMIN_NAME: z.string().trim().min(1).max(120).optional(),
    ADMIN_PASSWORD: z.string().min(12).max(128).optional(),
    // File storage. Cloudinary is used when all three values are set.
    // In development, a local uploads folder is used as a fallback.
    API_PUBLIC_URL: z.string().trim().url().default("http://localhost:5000"),
    UPLOAD_DIR: z.string().trim().min(1).optional(),
    CLOUDINARY_CLOUD_NAME: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    CLOUDINARY_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    CLOUDINARY_API_SECRET: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    // AI provider configuration (Chunk 8).
    AI_PROVIDER: z
      .preprocess(
        (value) => (value === "" ? undefined : value),
        z.enum(["openai", "anthropic", "google"]).optional(),
      ),
    AI_PROVIDER_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    AI_MODEL: z.string().trim().optional(),
    AI_EMBEDDING_MODEL: z.string().trim().optional(),
    // Provider-specific API keys (optional overrides).
    ANTHROPIC_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    GOOGLE_AI_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    OPENAI_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    // GitHub integration (public read-only data).
    GITHUB_USERNAME: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    GITHUB_TOKEN: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
    GITHUB_API_TOKEN: z
      .string()
      .trim()
      .optional()
      .transform((value) => value || undefined),
  })
  .superRefine((values, ctx) => {
    if (values.NODE_ENV !== "production") {
      return;
    }
    if (!values.JWT_ACCESS_SECRET || values.JWT_ACCESS_SECRET.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_ACCESS_SECRET"],
        message: "JWT_ACCESS_SECRET must be at least 32 characters in production",
      });
    }
    if (!values.JWT_REFRESH_SECRET || values.JWT_REFRESH_SECRET.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_SECRET"],
        message: "JWT_REFRESH_SECRET must be at least 32 characters in production",
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");
  // Fail fast and never print secret values.
  console.error(`Invalid environment configuration:\n${details}`);
  throw new Error("Invalid environment configuration");
}

const uploadDir = path.resolve(
  process.cwd(),
  parsed.data.UPLOAD_DIR ?? "uploads",
);

export const env = {
  ...parsed.data,
  uploadDir,
  isProduction: parsed.data.NODE_ENV === "production",
  isTest: parsed.data.NODE_ENV === "test",
  corsOrigins: parsed.data.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

export type Env = typeof env;
