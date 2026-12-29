import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { ApiError } from "../../utils/api-error";
import { sendSuccess } from "../../utils/api-response";
import {
  ACCESS_COOKIE,
  clearAuthCookies,
  CSRF_COOKIE,
  generateCsrfToken,
  REFRESH_COOKIE,
  setAuthCookies,
} from "../../utils/auth-cookies";
import { verifyAccessToken, verifyRefreshToken } from "../../utils/tokens";
import * as authService from "./service";
import type { LoginInput } from "./validation";

export async function loginController(_req: Request, res: Response) {
  const body = getValidated<LoginInput>(res, "body");
  const result = await authService.login(body);

  setAuthCookies(res, {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    csrfToken: result.csrfToken,
  });

  sendSuccess(res, {
    user: result.user,
    csrfToken: result.csrfToken,
  });
}

export async function refreshController(req: Request, res: Response) {
  const refreshToken = req.cookies?.[REFRESH_COOKIE];

  try {
    const result = await authService.refreshSession(refreshToken);
    const existingCsrf = req.cookies?.[CSRF_COOKIE];
    const csrfToken =
      typeof existingCsrf === "string" && existingCsrf.length >= 32
        ? existingCsrf
        : generateCsrfToken();

    setAuthCookies(res, {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      csrfToken,
    });

    sendSuccess(res, { user: result.user, csrfToken });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
}

export function logoutController(req: Request, res: Response) {
  const accessToken = req.cookies?.[ACCESS_COOKIE];
  const refreshToken = req.cookies?.[REFRESH_COOKIE];

  const accessPayload =
    typeof accessToken === "string" ? verifyAccessToken(accessToken) : null;
  const refreshPayload =
    typeof refreshToken === "string" ? verifyRefreshToken(refreshToken) : null;
  const userId = accessPayload?.sub ?? refreshPayload?.sub;

  clearAuthCookies(res);

  if (userId) {
    void authService.revokeSessionTokens(userId);
  }

  sendSuccess(res, { loggedOut: true });
}

export function meController(req: Request, res: Response) {
  if (!req.authUser) {
    throw ApiError.unauthorized();
  }
  sendSuccess(res, authService.getAuthUser(req.authUser));
}
