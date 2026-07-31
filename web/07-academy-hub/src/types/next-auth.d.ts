/**
 * NextAuth Type Augmentation
 *
 * Extends the default NextAuth `Session` and `JWT` interfaces to include
 * `id` and `role` fields that are added in the `auth.ts` callbacks.
 *
 * This file is automatically picked up by TypeScript via the `types`
 * path in tsconfig.json — no explicit import needed.
 */

import type { UserRole } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Augmented Session interface.
   * `session.user.id` and `session.user.role` are available anywhere
   * `auth()` or `useSession()` is called.
   */
  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  /**
   * Augmented JWT interface.
   * These fields are embedded in the JWT token and decoded per-request
   * without an additional database round-trip.
   */
  interface JWT {
    id: string;
    role: UserRole;
  }
}
