import { createHmac, randomInt } from "node:crypto";
import { config } from "../../config/index.js";
import { otpStore } from "./otp.store.js";
import { userRepository } from "./users.repository.js";
import { smsSender } from "../../shared/sms.js";
import { AppError } from "../../shared/errors.js";
import { ACCESS_TOKEN_TTL_SECONDS, signAccessToken } from "./token.js";

const hashOtp = (phone: string, code: string) =>
  createHmac("sha256", config.otp.secret).update(`${phone}:${code}`).digest("hex");

const generateCode = () => randomInt(0, 1_000_000).toString().padStart(6, "0");

export const otpService = {
  async requestOtp(phone: string): Promise<void> {
    //This runs the two Redis checks from earlier: 3os seconds cooldown and hourly cap
    //this is for registered and unregestered - runs before the db lookup
    await otpStore.registerRequest(phone);

    const user = await userRepository.findByPhone(phone);
    if (!user || !user.isActive) return; // quiet: the caller can't tell
    const code = generateCode();
    await otpStore.save(phone, hashOtp(phone, code));
    await smsSender.sendOtp(phone, code); // sends the code to the user's phone
  },
  async verifyOtp(
    phone: string,
    code: string,
  ): Promise<{ accessToken: string; tokenType: "Bearer"; expiresIn: number }> {
    const result = await otpStore.consume(phone, hashOtp(phone, code));
    if (result === "locked") throw AppError.tooManyRequests("Too many attempts. Request a new code.");
    if (result !== "ok") throw AppError.unauthorized("Invalid or expired code");

    const user = await userRepository.findByPhone(phone);
    if (!user || !user.isActive) throw AppError.unauthorized("Invalid or expired code");

    return {
      accessToken: signAccessToken({ id: user.id, role: user.role, employerId: user.employerId }),
      tokenType: "Bearer",
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    };
  },
};
