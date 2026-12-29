import { Router } from "express";
import { authRateLimiter } from "../../middleware/rate-limit";
import { requireAuth, requireCsrf } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  loginController,
  logoutController,
  meController,
  refreshController,
} from "./controller";
import { loginSchema } from "./validation";

export const authRouter = Router();

authRouter.post(
  "/login",
  authRateLimiter,
  validate(loginSchema, "body"),
  loginController,
);
authRouter.post("/refresh", authRateLimiter, refreshController);
authRouter.post("/logout", requireCsrf, logoutController);
authRouter.get("/me", requireAuth, meController);
