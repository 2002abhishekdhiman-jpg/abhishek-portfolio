import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate";
import { sendMail } from "./service";
import { sendSuccess } from "../../utils/api-response";
import type { SendMailInput } from "./validation";

export async function sendMailController(req: Request, res: Response) {
  const body = getValidated<SendMailInput>(res, "body");
  await sendMail({
    to: body.to,
    subject: body.subject,
    text: body.message,
  });
  sendSuccess(res, { message: "Mail sent successfully" });
}