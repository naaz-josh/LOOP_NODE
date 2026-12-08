import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errors.js";
import { verifyAccessToken } from "../modules/auth/token.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw AppError.unauthorized("Unauthorized");

  try {
    const payload = verifyAccessToken(header.slice("Bearer ".length));
    req.user = { id: payload.sub, role: payload.role };
  } catch {
    throw AppError.unauthorized("Unauthorized");
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw AppError.unauthorized("Unauthorized");
    if (!roles.includes(req.user.role)) throw AppError.forbidden("Forbidden");
    next();
  };
}