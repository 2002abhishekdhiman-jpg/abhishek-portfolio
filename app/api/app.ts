import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { apiCache } from "./middleware/cache";
import { env } from "./config/env";
import { getDatabaseState, pingDatabase } from "./config/database";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { apiRateLimiter } from "./middleware/rate-limit";
import { requestLogger } from "./middleware/request-logger";
import { requireAuth, requireCsrf, requirePermission } from "./middleware/auth";
import { sendSuccess } from "./utils/api-response";
import { analyticsAdminRouter, analyticsPublicRouter } from "./modules/analytics/routes";
import { githubUsernameRouter, githubPublicReposRouter, githubPublicContributionsRouter, githubUserRouter } from "./modules/github/routes";
import { authRouter } from "./modules/auth/routes";
import { blogAdminRouter, blogPublicRouter } from "./modules/blog/routes";
import { chatbotPublicRouter } from "./modules/chatbot/routes";
import { chatbotAdminRouter } from "./modules/chatbot/admin-routes";
import { contactAdminRouter, contactPublicRouter } from "./modules/contact/routes";
import { newsletterSubscribeRouter, newsletterUnsubscribeRouter, newsletterAdminRouter } from "./modules/newsletter/routes";
import { certificationAdminRouter, certificationPublicRouter } from "./modules/certification/routes";
import { educationAdminRouter, educationPublicRouter } from "./modules/education/routes";
import { experienceAdminRouter, experiencePublicRouter } from "./modules/experience/routes";
import { profileAdminRouter, profilePublicRouter } from "./modules/profile/routes";
import { projectsAdminRouter, projectsPublicRouter } from "./modules/projects/routes";
import { resumeAdminRouter, resumePublicRouter } from "./modules/resume/routes";
import { servicesAdminRouter, servicesPublicRouter } from "./modules/services/routes";
import { settingsAdminRouter, settingsPublicRouter } from "./modules/settings/routes";
import { skillsAdminRouter, skillsPublicRouter } from "./modules/skills/routes";
import { testimonialsAdminRouter, testimonialsPublicRouter } from "./modules/testimonials/routes";
import { uploadsAdminRouter } from "./modules/uploads/routes";
import { usersAdminRouter } from "./modules/users/routes";
import { mailAdminRouter } from "./modules/mail/routes";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "X-Request-Id"],
    }),
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use(requestLogger);

  app.use(
    "/api/uploads",
    express.static(path.resolve(env.uploadDir), {
      dotfiles: "deny",
      index: false,
      fallthrough: true,
      setHeaders(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "public, max-age=3600");
      },
    }),
  );

  app.get("/api/health", async (_req, res) => {
    sendSuccess(res, {
      status: "ok",
      uptime: Math.round(process.uptime()),
      database: getDatabaseState(),
      databasePing: await pingDatabase(),
      timestamp: new Date().toISOString(),
    });
  });

  const api = express.Router();
  api.use(apiRateLimiter);
  // Default: do not cache API responses unless a route opts in.
  api.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  // Public read APIs. Portfolio content must always be fresh so admin edits
  // show up immediately. These routes inherit the no-store header above.
  api.use("/profile", profilePublicRouter);
  api.use("/projects", projectsPublicRouter);
  api.use("/skills", skillsPublicRouter);
  api.use("/experience", experiencePublicRouter);
  api.use("/education", educationPublicRouter);
  api.use("/certification", certificationPublicRouter);
  api.use("/services", servicesPublicRouter);
  api.use("/testimonials", testimonialsPublicRouter);
  api.use("/blog", blogPublicRouter);
  api.use("/resume", resumePublicRouter);

  // GitHub integration (public, read-only).
  api.use("/github/username", apiCache(60), githubUsernameRouter);
  api.use("/github/repos", apiCache(300), githubPublicReposRouter);
  api.use("/github/contributions", apiCache(300), githubPublicContributionsRouter);
  api.use("/github/user", apiCache(60), githubUserRouter);

  // Public write APIs (validated and rate limited).
  api.use("/contact", contactPublicRouter);
  api.use("/analytics", analyticsPublicRouter);
  api.use("/chatbot", chatbotPublicRouter);
  api.use("/newsletter/subscribe", newsletterSubscribeRouter);
  api.use("/newsletter/unsubscribe", newsletterUnsubscribeRouter);
  api.use("/settings", settingsPublicRouter);

  // AI Studio admin routes (admin only, CSRF protected)
  api.use("/admin/chatbot", chatbotAdminRouter);
  api.use("/auth", authRouter);

  // Admin APIs.
  const admin = express.Router();
  admin.use(requireAuth);
  admin.use(requireCsrf);

  admin.use("/users", requirePermission("users:manage"), usersAdminRouter);
  admin.use("/settings", requirePermission("settings:manage"), settingsAdminRouter);
  admin.use("/contact", requirePermission("messages:manage"), contactAdminRouter);
admin.use("/mail", requirePermission("messages:manage"), mailAdminRouter);
  admin.use("/analytics", requirePermission("analytics:read"), analyticsAdminRouter);
  admin.use("/uploads", requirePermission("content:write"), uploadsAdminRouter);
  admin.use("/newsletter", requirePermission("settings:manage"), newsletterAdminRouter);

  admin.use("/profile", requirePermission("content:write"), profileAdminRouter);
  admin.use("/projects", requirePermission("content:write"), projectsAdminRouter);
  admin.use("/skills", requirePermission("content:write"), skillsAdminRouter);
  admin.use("/experience", requirePermission("content:write"), experienceAdminRouter);
  admin.use("/education", requirePermission("content:write"), educationAdminRouter);
  admin.use("/certification", requirePermission("content:write"), certificationAdminRouter);
  admin.use("/services", requirePermission("content:write"), servicesAdminRouter);
  admin.use("/testimonials", requirePermission("content:write"), testimonialsAdminRouter);
  admin.use("/blog", requirePermission("content:write"), blogAdminRouter);
  admin.use("/resume", requirePermission("content:write"), resumeAdminRouter);

  api.use("/admin", admin);

  app.use("/api", api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}