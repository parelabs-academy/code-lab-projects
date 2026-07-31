/**
 * NextAuth v5 Configuration
 *
 * Handles authentication via:
 *  - Credentials (email + bcrypt password)
 *  - Google OAuth (optional, requires AUTH_GOOGLE_ID/SECRET in env)
 *
 * JWT callbacks attach `id` and `role` to both the token and session,
 * so they are accessible throughout the app via `auth()` or `useSession()`.
 */

import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),

  // ---------------------------------------------------------------------------
  // Session strategy
  // ---------------------------------------------------------------------------
  session: {
    strategy: "jwt",
    // Tokens expire after 30 days; refresh on each request keeps active users logged in
    maxAge: 30 * 24 * 60 * 60,
  },

  // ---------------------------------------------------------------------------
  // Custom pages
  // ---------------------------------------------------------------------------
  pages: {
    signIn: "/login",
    error: "/login",
  },

  // ---------------------------------------------------------------------------
  // Providers
  // ---------------------------------------------------------------------------
  providers: [
    /**
     * Google OAuth
     * Set AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET in your .env to enable.
     * The PrismaAdapter automatically links OAuth accounts to existing users
     * if the same email is already registered via credentials.
     */
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
      allowDangerousEmailAccountLinking: true,
    }),

    /**
     * Credentials Provider
     * Validates email and bcrypt-hashed password against the database.
     * Only active users (isActive: true) are allowed to sign in.
     */
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
            password: true,
            isActive: true,
          },
        });

        // User not found or registered via OAuth only (no password set)
        if (!user || !user.password) return null;

        // Reject deactivated accounts
        if (!user.isActive) return null;

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],

  // ---------------------------------------------------------------------------
  // Callbacks
  // ---------------------------------------------------------------------------
  callbacks: {
    /**
     * JWT callback — runs on every token creation / refresh.
     * We embed `id` and `role` into the token so they travel with the JWT
     * and are available without an extra DB lookup on each request.
     */
    async jwt({ token, user }) {
      // On initial sign-in, `user` is populated from the authorize() return value
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role?: UserRole }).role ?? "STUDENT";
      }

      // Re-fetch the role from DB on each token refresh in case it was changed by an admin
      if (token.id && !user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true, isActive: true },
        });

        if (dbUser) {
          token.role = dbUser.role;
          // Revoke token if account was deactivated
          if (!dbUser.isActive) {
            return { ...token, error: "AccountDeactivated" };
          }
        }
      }

      return token;
    },

    /**
     * Session callback — shapes the session object that is exposed to the client.
     * We transfer `id` and `role` from the JWT token to `session.user`.
     */
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});
