import { prisma } from "@/lib/prisma";
import { AppError } from "@/middleware/errorHandler";
import bcrypt from "bcryptjs";

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  if (!user) {
    throw new AppError(404, "User tidak ditemukan", "USER_NOT_FOUND");
  }

  return user;
}

export async function updateUser(
  id: string,
  data: { name?: string; email?: string; currentPassword?: string; newPassword?: string }
) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { password: true, email: true },
  });

  if (!user) {
    throw new AppError(404, "User tidak ditemukan", "USER_NOT_FOUND");
  }

  // If changing password, verify current password first
  if (data.newPassword) {
    if (!data.currentPassword) {
      throw new AppError(400, "Password saat ini diperlukan", "CURRENT_PASSWORD_REQUIRED");
    }
    const valid = await bcrypt.compare(data.currentPassword, user.password);
    if (!valid) {
      throw new AppError(400, "Password saat ini tidak sesuai", "WRONG_CURRENT_PASSWORD");
    }
  }

  // If changing email, check uniqueness
  if (data.email && data.email !== user.email) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });
    if (existing) {
      throw new AppError(409, "Email sudah digunakan", "EMAIL_TAKEN");
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.email && { email: data.email }),
      ...(data.newPassword && {
        password: await bcrypt.hash(data.newPassword, 12),
      }),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updated;
}
