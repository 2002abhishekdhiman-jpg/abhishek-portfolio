import { Router } from "express";
import { validate } from "../../middleware/validate";
import { sendMailController } from "./controller";
import { sendMailSchema } from "./validation";

export const mailAdminRouter = Router();
mailAdminRouter.post(
  "/send",
  validate(sendMailSchema, "body"),
  sendMailController,
);