import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { env } from "@/config/env";
import { AppError } from "@/middleware/errorHandler";
import type { JwtPayload } from "@/middleware/auth";
import type { Role } from "@prisma/client";

const SALT_ROUNDS = 12;

// ─── Token helpers ────────────────────────────────────────────────────────────

export function generateAccessToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function verifyRefreshToken(token: string): { sub: string } {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string };
  } catch {
    throw new AppError(401, "Refresh token tidak valid atau sudah kadaluarsa", "INVALID_REFRESH_TOKEN");
  }
}

// ─── Auth operations ──────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
}

export async function register(
  email: string,
  name: string,
  password: string
): Promise<{ user: SafeUser; tokens: AuthTokens }> {
  // Check if email already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "Email sudah terdaftar", "EMAIL_TAKEN");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { email, name, password: hashedPassword },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  const tokens = buildTokens(user);
  return { user, tokens };
}

export async function login(
  email: string,
  password: string
): Promise<{ user: SafeUser; tokens: AuthTokens }> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      password: true,
      createdAt: true,
    },
  });

  // Use constant-time comparison to avoid timing attacks
  const passwordMatch = user
    ? await bcrypt.compare(password, user.password)
    : await bcrypt.compare(password, "$2b$12$invalidhashfortimingprevention");

  if (!user || !passwordMatch) {
    throw new AppError(401, "Email atau password salah", "INVALID_CREDENTIALS");
  }

  const { password: _, ...safeUser } = user;
  const tokens = buildTokens(safeUser);
  return { user: safeUser, tokens };
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const payload = verifyRefreshToken(refreshToken);

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    throw new AppError(401, "Akun tidak ditemukan", "USER_NOT_FOUND");
  }

  return buildTokens(user);
}

// ─── Private helpers ──────────────────────────────────────────────────────────

function buildTokens(user: { id: string; email: string; role: Role }): AuthTokens {
  const accessToken = generateAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = generateRefreshToken(user.id);
  return { accessToken, refreshToken };
}
