import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env";
import { AppError } from "./errorHandler";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";

export interface JwtPayload {
  sub: string; // user id
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
}

// Augment Express Request to carry authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: Role;
      };
    }
  }
}

/**
 * Verify JWT and attach `req.user`. Throws 401 if missing or invalid.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "Token autentikasi diperlukan", "MISSING_TOKEN");
    }

    const token = header.slice(7);
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    // Verify user still exists in DB (handles deleted accounts)
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      throw new AppError(401, "Akun tidak ditemukan", "USER_NOT_FOUND");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Require specific role(s). Must be used after `authenticate`.
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          "Anda tidak memiliki izin untuk aksi ini",
          "FORBIDDEN"
        )
      );
      return;
    }
    next();
  };
}
