import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errors.js";
import { employerParamSchema } from "../modules/auth/users.validation.js";
import { verifyAccessToken } from "../modules/auth/token.js";



export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw AppError.unauthorized("Unauthorized");

  try {
    const payload = verifyAccessToken(header.slice("Bearer ".length));
    req.user = { id: payload.sub, role: payload.role, employerId: payload.employerId };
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


export function requireEmployerAccess(req: Request, _res: Response, next: NextFunction) {
  const { employerId } = employerParamSchema.parse(req.params);
  const user = req.user;
  if (!user) throw AppError.unauthorized("Unauthorized");
  if (user.role === "op_admin") return next();
  if (user.role === "hr_admin" && user.employerId === employerId) return next();
  throw AppError.forbidden("Forbidden");
}

