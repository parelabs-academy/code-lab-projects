"use server";

/**
 * Authentication Server Actions
 *
 * All mutations related to user identity — registration and profile updates.
 * These actions run exclusively on the server and are never bundled into the client.
 *
 * Error handling: every action returns a typed result object rather than
 * throwing, allowing the caller to handle failures without try/catch.
 */

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { isValidEmail, isStrongPassword } from "@/lib/utils";
import type { ApiResponse, RegisterInput, ProfileInput } from "@/types";

const BCRYPT_ROUNDS = 12;

// ---------------------------------------------------------------------------
// registerUser
// ---------------------------------------------------------------------------

/**
 * Creates a new STUDENT account after validating input and checking for
 * duplicate emails.
 *
 * @param data - { name, email, password }
 * @returns ApiResponse with the new user's id and email on success
 */
export async function registerUser(
  data: RegisterInput
): Promise<ApiResponse<{ id: string; email: string }>> {
  const { name, email, password } = data;

  // --- Input validation ---
  if (!name || name.trim().length < 2) {
    return { success: false, error: "Nama minimal 2 karakter." };
  }

  if (!email || !isValidEmail(email)) {
    return { success: false, error: "Format email tidak valid." };
  }

  if (!password || !isStrongPassword(password)) {
    return {
      success: false,
      error:
        "Password minimal 8 karakter dan harus mengandung huruf besar, huruf kecil, dan angka.",
    };
  }

  // --- Duplicate check ---
  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true },
  });

  if (existing) {
    return { success: false, error: "Email sudah terdaftar. Silakan login." };
  }

  // --- Create user ---
  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "STUDENT",
    },
    select: { id: true, email: true },
  });

  return {
    success: true,
    data: { id: user.id, email: user.email },
    message: "Akun berhasil dibuat. Silakan login.",
  };
}

// ---------------------------------------------------------------------------
// updateProfile
// ---------------------------------------------------------------------------

/**
 * Updates the authenticated user's display name and/or profile image.
 * Requires an active session — returns an error if called unauthenticated.
 *
 * @param data - { name, image? }
 * @returns ApiResponse with updated name on success
 */
export async function updateProfile(
  data: ProfileInput
): Promise<ApiResponse<{ name: string }>> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized. Silakan login terlebih dahulu." };
  }

  const { name, image } = data;

  if (!name || name.trim().length < 2) {
    return { success: false, error: "Nama minimal 2 karakter." };
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: name.trim(),
      ...(image !== undefined && { image }),
    },
    select: { name: true },
  });

  return {
    success: true,
    data: { name: updated.name ?? "" },
    message: "Profil berhasil diperbarui.",
  };
}

// ---------------------------------------------------------------------------
// changePassword
// ---------------------------------------------------------------------------

/**
 * Allows a credentials-registered user to change their password.
 * Verifies the current password before applying the new one.
 *
 * @param currentPassword - The user's existing password
 * @param newPassword     - The desired new password
 * @returns ApiResponse (no data payload on success)
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<ApiResponse<null>> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  if (!isStrongPassword(newPassword)) {
    return {
      success: false,
      error:
        "Password baru minimal 8 karakter dan harus mengandung huruf besar, huruf kecil, dan angka.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true },
  });

  if (!user?.password) {
    return {
      success: false,
      error: "Akun ini menggunakan OAuth dan tidak memiliki password.",
    };
  }

  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isCurrentPasswordValid) {
    return { success: false, error: "Password saat ini tidak sesuai." };
  }

  const hashedNew = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedNew },
  });

  return { success: true, data: null, message: "Password berhasil diubah." };
}
