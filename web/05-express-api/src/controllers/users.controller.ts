import type { Request, Response, NextFunction } from "express";
import * as usersService from "@/services/users.service";
import { AppError } from "@/middleware/errorHandler";
import { z } from "zod";

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    const user = await usersService.getUserById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

const updateUserSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  email: z.string().email().toLowerCase().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function updateMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }

    const data = updateUserSchema.parse(req.body);
    const user = await usersService.updateUser(req.user.id, data);

    res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui",
      data: user,
    });
  } catch (err) {
    next(err);
  }
}
