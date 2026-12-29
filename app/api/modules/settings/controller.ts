import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { sendSuccess } from "../../utils/api-response";
import * as settingsService from "./service";
import type { SettingsUpdateInput } from "./validation";

export async function getPublicSettingsController(_req: Request, res: Response) {
  sendSuccess(res, await settingsService.getPublicSettings());
}

export async function getAdminSettingsController(_req: Request, res: Response) {
  sendSuccess(res, await settingsService.getAdminSettings());
}

export async function updateSettingsController(req: Request, res: Response) {
  const body = getValidated<SettingsUpdateInput>(res, "body");
  sendSuccess(res, await settingsService.updateSettings(body, req));
}
