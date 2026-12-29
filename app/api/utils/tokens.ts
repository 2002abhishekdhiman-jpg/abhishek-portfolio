import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { AdminRole } from "../types/common";

export type TokenType = "access" | "refresh";

export type TokenPayload = {
  sub: string;
  role: AdminRole;
  tv: number;
  type: TokenType;
};

function getSecret(type: TokenType): string {
  const secret =
    type === "access" ? env.JWT_ACCESS_SECRET : env.JWT_REFRESH_SECRET;
  if (!secret) {
    throw new Error(`JWT ${type} secret is not configured`);
  }
  return secret;
}

function signToken(
  user: { id: string; role: AdminRole; tokenVersion: number },
  type: TokenType,
): string {
  const expiresIn =
    type === "access" ? env.JWT_ACCESS_EXPIRES_IN : env.JWT_REFRESH_EXPIRES_IN;
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    tv: user.tokenVersion,
    type,
  };
  return jwt.sign(payload, getSecret(type), {
    expiresIn: expiresIn as SignOptions["expiresIn"],
  });
}

export function signAccessToken(user: {
  id: string;
  role: AdminRole;
  tokenVersion: number;
}): string {
  return signToken(user, "access");
}

export function signRefreshToken(user: {
  id: string;
  role: AdminRole;
  tokenVersion: number;
}): string {
  return signToken(user, "refresh");
}

function verifyToken(token: string, type: TokenType): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret(type));
    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }
    const payload = decoded as Partial<TokenPayload>;
    if (
      payload.type !== type ||
      typeof payload.sub !== "string" ||
      typeof payload.tv !== "number" ||
      (payload.role !== "admin" && payload.role !== "editor")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      tv: payload.tv,
      type: payload.type,
    };
  } catch {
    return null;
  }
}

export function verifyAccessToken(token: string): TokenPayload | null {
  return verifyToken(token, "access");
}

export function verifyRefreshToken(token: string): TokenPayload | null {
  return verifyToken(token, "refresh");
}

/** Convert values like "15m", "7d", "12h" to milliseconds. */
export function parseDurationToMs(value: string): number {
  const match = /^(\d+)\s*([smhd])$/i.exec(value.trim());
  if (!match) {
    return 15 * 60 * 1000;
  }
  const amount = Number(match[1]);
  const unit = (match[2] ?? "m").toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 60 * 1000);
}
