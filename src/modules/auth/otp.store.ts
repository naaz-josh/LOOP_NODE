//This file is the only place that knows how OTPs are kept in Redis.

import { redis } from "../../shared/redis.js";
import { config } from "../../config/index.js";
import { AppError } from "../../shared/errors.js";
import { timingSafeEqual } from "node:crypto";

//timingSafeEqual is a built-in Node function that compares two values safely (explained in Block 3).
//config supplies the OTP settings (TTL, attempt limit, cooldown).
//AppError lets the store signal "too many requests" or "service unavailable".
//redis is the shared client from redis.ts.

//key names
const k = {
  otp: (p: string) => `otp:${p}`,
  attempts: (p: string) => `otp_attempts:${p}`,
  cooldown: (p: string) => `otp_cooldown:${p}`,
  hourly: (p: string) => `otp_hourly:${p}`,
};

//otp-hashofthe code - 5 minutes
//attempts-How many wrong guesses so far - 5 attempts
//A marker meaning "just requested, wait"- 30seconds
//hourly -How many codes were requested this hour

/*It compares two strings, here the stored hash and the hash of the code the user typed.*/

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.error("Redis failure:", err);
    throw AppError.serviceUnavailable();
  }
}

export type ConsumeResult = "ok" | "invalid" | "locked";

//Register request - called first when someone asked for otp
//ioredis is a Node.js library that lets your code talk to a Redis server. It plays the same role for Redis that pg plays for Postgres.

export const otpStore = {
    registerRequest(phone: string) {
      return guard(async () => {
        const ok = await redis.set(k.cooldown(phone), "1", "EX", config.otp.resendCooldownSeconds, "NX");
        if (ok !== "OK") throw AppError.tooManyRequests("Please wait before requesting another code");
  
        await redis.set(k.hourly(phone), "0", "EX", 3600, "NX"); // creates the key WITH a TTL
        const count = await redis.incr(k.hourly(phone));         // INCR keeps that TTL
        if (count > config.otp.maxRequestsPerHour) {
          throw AppError.tooManyRequests("Too many code requests. Try again later.");
        }
      });
    },
  
    save(phone: string, hash: string) {
      return guard(async () => {
        await redis.multi()
          .set(k.otp(phone), hash, "EX", config.otp.ttlSeconds)
          .del(k.attempts(phone))
          .exec();
      });
    },
  
    consume(phone: string, candidateHash: string): Promise<ConsumeResult> {
      return guard(async () => {
        const stored = await redis.get(k.otp(phone));
        if (!stored) return "invalid";
  
        await redis.set(k.attempts(phone), "0", "EX", config.otp.ttlSeconds, "NX");
        const attempts = await redis.incr(k.attempts(phone));
        if (attempts > config.otp.maxAttempts) {
          await redis.del(k.otp(phone));
          return "locked";
        }
  
        if (!safeEqual(stored, candidateHash)) return "invalid";
  
        const deleted = await redis.del(k.otp(phone)); // one-time use: only one caller gets 1
        if (deleted !== 1) return "invalid";
        await redis.del(k.attempts(phone));
        return "ok";
      });
    },
  };