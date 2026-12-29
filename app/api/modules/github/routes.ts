import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requirePermission } from "../../middleware/auth";
import { githubRateLimiter } from "../../middleware/rate-limit";
import { validate } from "../../middleware/validate";
import { sendSuccess } from "../../utils/api-response";
import * as settingsService from "../settings/service";
import {
  fetchGitHubRepos,
  fetchGitHubPublicActivity,
  fetchGitHubUserInfo,
} from "./service";

/** GET /api/github/username - Get configured GitHub username from settings */
export const githubUsernameRouter = Router();
githubUsernameRouter.get(
  "/username",
  async (_req: Request, res: Response) => {
    const settings = await settingsService.getPublicSettings();
    sendSuccess(res, { username: settings.githubUsername || "" });
  }
);

/** POST /api/github/username - Set GitHub username (admin only) */
githubUsernameRouter.post(
  "/username",
  requirePermission("settings:manage"),
  validate(
    z.object({
      username: z.string().trim().min(1).max(100),
    }),
    "body"
  ),
  async (req: Request, res: Response) => {
    const { username } = req.body as { username: string };
    await settingsService.updateSettings({ githubUsername: username }, req);
    sendSuccess(res, { username });
  }
);

/** GET /api/github/repos - Get GitHub repositories (public) */
export const githubPublicReposRouter = Router();
githubPublicReposRouter.get(
  "/repos",
  githubRateLimiter,
  async (_req: Request, res: Response) => {
    const { username } = _req.query as { username?: string };

    let userName = username;
    if (!userName) {
      const settings = await settingsService.getPublicSettings();
      userName = settings.githubUsername;
    }

    if (!userName) {
      sendSuccess(res, { repos: [], error: "No GitHub username configured" });
      return;
    }

    const result = await fetchGitHubRepos(userName);
    sendSuccess(res, result);
  }
);

/** GET /api/github/activity - Get GitHub public activity (public) */
export const githubPublicActivityRouter = Router();
githubPublicActivityRouter.get(
  "/activity",
  githubRateLimiter,
  async (_req: Request, res: Response) => {
    const { username } = _req.query as { username?: string };

    let userName = username;
    if (!userName) {
      const settings = await settingsService.getPublicSettings();
      userName = settings.githubUsername;
    }

    if (!userName) {
      sendSuccess(res, { events: [], error: "No GitHub username configured" });
      return;
    }

    const result = await fetchGitHubPublicActivity(userName);
    sendSuccess(res, result);
  }
);

/** GET /api/github/user - Get GitHub user info (public) */
export const githubUserRouter = Router();
githubUserRouter.get(
  "/user",
  githubRateLimiter,
  async (_req: Request, res: Response) => {
    const { username } = _req.query as { username?: string };

    let userName = username;
    if (!userName) {
      const settings = await settingsService.getPublicSettings();
      userName = settings.githubUsername;
    }

    if (!userName) {
      sendSuccess(res, { user: null, error: "No GitHub username configured" });
      return;
    }

    const result = await fetchGitHubUserInfo(userName);
    sendSuccess(res, result);
  }
);