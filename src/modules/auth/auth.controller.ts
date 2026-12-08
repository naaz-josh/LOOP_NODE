import type { Request, Response } from "express";
import { otpService } from "./otp.service.js";
import { requestOtpSchema, verifyOtpSchema } from "./auth.validation.js";

export async function requestOtp(req: Request, res: Response) {
  const { phone } = requestOtpSchema.parse(req.body);
  await otpService.requestOtp(phone);
  res.json({ message: "If this number is registered, a code has been sent." });
}

export async function verifyOtp(req: Request, res: Response) {
  const { phone, code } = verifyOtpSchema.parse(req.body);
  res.json(await otpService.verifyOtp(phone, code));
}
