import { Router } from "express";
import * as usersController from "@/controllers/users.controller";
import { authenticate } from "@/middleware/auth";

const router = Router();

/**
 * GET /users/me
 * Get current user's full profile with post/comment counts.
 */
router.get("/me", authenticate, usersController.getMe);

/**
 * PUT /users/me
 * Update current user's profile (name, email, password).
 */
router.put("/me", authenticate, usersController.updateMe);

export default router;
