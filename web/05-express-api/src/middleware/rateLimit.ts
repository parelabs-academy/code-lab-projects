import rateLimit from "express-rate-limit";

/**
 * General API rate limiter: 100 requests per 15 minutes per IP.
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit.",
      code: "RATE_LIMIT_EXCEEDED",
    },
  },
});

/**
 * Stricter limiter for auth endpoints: 10 requests per 15 minutes per IP.
 * Helps protect against brute-force attacks on login/register.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Only count failed requests
  message: {
    success: false,
    error: {
      message:
        "Terlalu banyak percobaan login. Coba lagi dalam 15 menit.",
      code: "AUTH_RATE_LIMIT_EXCEEDED",
    },
  },
});
