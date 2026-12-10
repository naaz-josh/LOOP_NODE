import jwt from 'jsonwebtoken'
import { config } from '../../config/index.js'

//The token carries the user id (sub), role, and employer id. Never put sensitive data in it, because a JWT is signed, not encrypted, and anyone can read the payload.
//Pin the algorithm (algorithms: ["HS256"]) when verifying. Skipping this is a known security mistake.
//The 15-minute expiry is deliberate. A JWT can't be revoked before it expires, so you keep it short and use refresh tokens for long sessions.
export function signAccessToken(user: { id: string; role: string; employerId: string | null }): string {
  return jwt.sign({ role: user.role, employerId: user.employerId }, config.jwtSecret, {
    subject: user.id,
    expiresIn: "15m",
    algorithm: "HS256",
  });
}

export function verifyAccessToken(token: string): { sub: string; role: string; employerId: string | null } {
  const payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  if (
    typeof payload === "string" ||
    !payload.sub ||
    typeof payload.role !== "string" ||
    (payload.employerId !== null && typeof payload.employerId !== "string")
  ) {
    throw new Error("Invalid token payload");
  }
  return { sub: payload.sub, role: payload.role, employerId: payload.employerId };
}

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60