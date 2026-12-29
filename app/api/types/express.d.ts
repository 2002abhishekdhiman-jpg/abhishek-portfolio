import type { AuthUser } from "./common";

declare global {
  namespace Express {
    interface Locals {
      validated?: Record<string, unknown>;
      authUser?: AuthUser;
    }

    interface Request {
      authUser?: AuthUser;
    }
  }
}

export {};
