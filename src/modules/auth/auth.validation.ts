import { z } from "zod";
import { phone } from "./users.validation.js";

export const requestOtpSchema = z.object({ phone });
export const verifyOtpSchema = z.object({
  phone,
  code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});
