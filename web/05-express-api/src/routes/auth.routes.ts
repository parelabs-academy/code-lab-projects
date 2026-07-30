import { Router } from "express";
import * as authController from "@/controllers/auth.controller";
import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/auth";
import { authLimiter } from "@/middleware/rateLimit";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "@/schemas/auth.schema";

const router = Router();

/**
 * POST /auth/register
 * Register a new user account.
 */
router.post(
  "/register",
  authLimiter,
  validate({ body: registerSchema.shape.body }),
  authController.register
);

/**
 * POST /auth/login
 * Authenticate and receive access + refresh tokens.
 */
router.post(
  "/login",
  authLimiter,
  validate({ body: loginSchema.shape.body }),
  authController.login
);

/**
 * POST /auth/refresh
 * Exchange a valid refresh token for a new access token.
 */
router.post(
  "/refresh",
  validate({ body: refreshSchema.shape.body }),
  authController.refresh
);

/**
 * GET /auth/me
 * Get the currently authenticated user.
 */
router.get("/me", authenticate, authController.me);

export default router;
