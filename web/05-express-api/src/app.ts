import express, { type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "@/config/env";
import { generalLimiter } from "@/middleware/rateLimit";
import { errorHandler } from "@/middleware/errorHandler";
import routes from "@/routes/index";

const app = express();

// ─── Security ─────────────────────────────────────────────────────────────────

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Logging ──────────────────────────────────────────────────────────────────

app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

// ─── Body parsing ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate limiting ────────────────────────────────────────────────────────────

app.use(generalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use("/api/v1", routes);

// 404 handler for unknown routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      message: "Route tidak ditemukan",
      code: "ROUTE_NOT_FOUND",
    },
  });
});

// ─── Global error handler ─────────────────────────────────────────────────────
// Must be last middleware — 4-argument signature signals Express it's an error handler
app.use(errorHandler);

export default app;
