import bcrypt from "bcryptjs";
import { logger } from "../../config/logger";
import type { AuthUser } from "../../types/common";
import { ApiError } from "../../utils/api-error";
import { generateCsrfToken } from "../../utils/auth-cookies";
import { logActivity } from "../../utils/activity";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/tokens";
import { UserModel } from "../users/model";
import type { LoginInput } from "./validation";

const INVALID_CREDENTIALS = "Invalid email or password.";

export type AuthResult = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
};

function toAuthUser(user: {
  _id: unknown;
  email: string;
  name: string;
  role: string;
  tokenVersion?: number;
}): AuthUser {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role === "editor" ? "editor" : "admin",
    tokenVersion: user.tokenVersion ?? 0,
  };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await UserModel.findOne({ email: input.email })
    .select("+passwordHash")
    .lean()
    .exec();

  // Always run a hash comparison to reduce timing differences.
  const hash =
    user?.passwordHash ??
    "$2b$12$hwIMhugFDn7Dv2d0eW62p.t0E9c/H/zg5rNErgVZ.s2vahzfxiety";
  const passwordMatches = await bcrypt.compare(input.password, hash);

  if (!user || !user.isActive || !passwordMatches) {
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }

  const authUser = toAuthUser(user);
  const tokenVersion = user.tokenVersion ?? 0;

  await UserModel.updateOne(
    { _id: user._id },
    { $set: { lastLoginAt: new Date() } },
  ).exec();

  void logActivity({
    actor: authUser.id,
    action: "login",
    entity: "Auth",
    entityId: authUser.id,
  });

  return {
    user: { id: authUser.id, email: authUser.email, name: authUser.name, role: authUser.role },
    accessToken: signAccessToken({
      id: authUser.id,
      role: authUser.role,
      tokenVersion,
    }),
    refreshToken: signRefreshToken({
      id: authUser.id,
      role: authUser.role,
      tokenVersion,
    }),
    csrfToken: generateCsrfToken(),
  };
}

export async function refreshSession(refreshToken: string | undefined): Promise<{
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}> {
  if (!refreshToken) {
    throw ApiError.unauthorized("Your session has expired. Please sign in again.");
  }

  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    throw ApiError.unauthorized("Your session has expired. Please sign in again.");
  }

  const user = await UserModel.findById(payload.sub)
    .select("_id email name role isActive tokenVersion")
    .lean()
    .exec();

  if (
    !user ||
    !user.isActive ||
    (user.tokenVersion ?? 0) !== payload.tv
  ) {
    throw ApiError.unauthorized("Your session is no longer valid. Please sign in again.");
  }

  const authUser = toAuthUser(user);
  const tokenVersion = user.tokenVersion ?? 0;

  return {
    user: { id: authUser.id, email: authUser.email, name: authUser.name, role: authUser.role },
    accessToken: signAccessToken({
      id: authUser.id,
      role: authUser.role,
      tokenVersion,
    }),
    refreshToken: signRefreshToken({
      id: authUser.id,
      role: authUser.role,
      tokenVersion,
    }),
  };
}

/** Revoke all refresh tokens for a user and invalidate current sessions. */
export async function revokeSessionTokens(userId: string) {
  try {
    await UserModel.updateOne(
      { _id: userId },
      { $inc: { tokenVersion: 1 } },
    ).exec();
  } catch (error) {
    logger.warn({ error }, "Could not increment token version on logout");
  }
}

export function getAuthUser(user: AuthUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}
