import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { sendSuccess } from "../../utils/api-response";
import * as profileService from "./service";
import type { ProfileUpdateInput } from "./validation";

export async function getProfileController(_req: Request, res: Response) {
  sendSuccess(res, await profileService.getProfile());
}

export async function updateProfileController(req: Request, res: Response) {
  const body = getValidated<ProfileUpdateInput>(res, "body");
  sendSuccess(res, await profileService.updateProfile(body, req));
}
