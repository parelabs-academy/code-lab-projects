import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly message: string,
    public readonly code?: string
  ) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response<ErrorResponse>,
  _next: NextFunction
): void {
  // Known application error
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: { message: err.message, code: err.code },
    });
    return;
  }

  // Zod validation error
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      error: {
        message: "Validasi gagal",
        code: "VALIDATION_ERROR",
        details,
      },
    });
    return;
  }

  // Prisma known errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": {
        // Unique constraint violation
        const field = (err.meta?.target as string[])?.join(", ") ?? "field";
        res.status(409).json({
          success: false,
          error: {
            message: `${field} sudah digunakan`,
            code: "DUPLICATE_ENTRY",
          },
        });
        return;
      }
      case "P2025":
        // Record not found
        res.status(404).json({
          success: false,
          error: { message: "Data tidak ditemukan", code: "NOT_FOUND" },
        });
        return;
      case "P2003":
        // Foreign key constraint
        res.status(400).json({
          success: false,
          error: {
            message: "Referensi data tidak valid",
            code: "FOREIGN_KEY_CONSTRAINT",
          },
        });
        return;
    }
  }

  // JWT errors
  if (err instanceof TokenExpiredError) {
    res.status(401).json({
      success: false,
      error: { message: "Token sudah kadaluarsa", code: "TOKEN_EXPIRED" },
    });
    return;
  }

  if (err instanceof JsonWebTokenError) {
    res.status(401).json({
      success: false,
      error: { message: "Token tidak valid", code: "INVALID_TOKEN" },
    });
    return;
  }

  // Unhandled error — log and return generic 500
  console.error("[ERROR]", err);
  res.status(500).json({
    success: false,
    error: {
      message: "Terjadi kesalahan pada server",
      code: "INTERNAL_SERVER_ERROR",
    },
  });
}
