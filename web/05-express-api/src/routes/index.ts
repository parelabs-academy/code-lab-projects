import { Router } from "express";
import authRoutes from "./auth.routes";
import postsRoutes from "./posts.routes";
import usersRoutes from "./users.routes";

const router = Router();

// Health check
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? "1.0.0",
  });
});

// API routes
router.use("/auth", authRoutes);
router.use("/posts", postsRoutes);
router.use("/users", usersRoutes);

export default router;
