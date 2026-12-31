import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { ApiError } from "../../utils/api-error";
import { sendSuccess } from "../../utils/api-response";
import * as resumeService from "./service";
import type { ResumeUpdateInput } from "./validation";

export async function getResumeController(_req: Request, res: Response) {
  sendSuccess(res, await resumeService.getResume());
}

export async function getAdminResumeController(_req: Request, res: Response) {
  sendSuccess(res, await resumeService.getAdminResume());
}

export async function getResumeFileController(req: Request, res: Response) {
  const { versionId } = getValidated<{ versionId: string }>(res, "params");
  const file = await resumeService.getResumeFile(versionId);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Length", String(file.buffer.length));
  res.setHeader("Content-Disposition", `inline; filename="${file.fileName}"`);
  res.setHeader("Cache-Control", "no-store");
  res.end(file.buffer);
}

export async function updateResumeController(req: Request, res: Response) {
  const body = getValidated<ResumeUpdateInput>(res, "body");
  sendSuccess(res, await resumeService.updateResume(body, req));
}

export async function uploadResumeController(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest("MISSING_FILE", "Choose a PDF resume to upload.");
  }
  const updated = await resumeService.uploadResume(
    {
      buffer: req.file.buffer,
      size: req.file.size,
      originalname: req.file.originalname,
    },
    req,
  );
  sendSuccess(res, updated, { status: 201 });
}

export async function activateResumeVersionController(req: Request, res: Response) {
  const { versionId } = getValidated<{ versionId: string }>(res, "params");
  sendSuccess(res, await resumeService.activateResumeVersion(versionId, req));
}

export async function deleteResumeVersionController(req: Request, res: Response) {
  const { versionId } = getValidated<{ versionId: string }>(res, "params");
  sendSuccess(res, await resumeService.deleteResumeVersion(versionId, req));
}
