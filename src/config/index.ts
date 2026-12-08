function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

const databaseUrl = required("DATABASE_URL");
const jwtSecret = required("JWT_SECRET");
const redisUrl = required("REDIS_URL");
const otp = {
  secret: required("OTP_SECRET"),
  ttlSeconds: Number(process.env.OTP_TTL_SECONDS ?? 300),
  maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS ?? 5),
  resendCooldownSeconds: Number(process.env.OTP_RESEND_COOLDOWN_SECONDS ?? 30),
  maxRequestsPerHour: Number(process.env.OTP_MAX_REQUESTS_PER_HOUR ?? 5),
}


export const config = {
  databaseUrl,
  jwtSecret,
  redisUrl,
  otp,
};
