/**
 * Utility functions used across the AcademyHub application.
 *
 * All functions are pure (no side effects) and fully typed.
 * Import selectively to keep bundle sizes optimal.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// ---------------------------------------------------------------------------
// Styling
// ---------------------------------------------------------------------------

/**
 * Merges class names using clsx and tailwind-merge.
 * Resolves Tailwind conflicts (e.g., `p-4` overrides `p-2`).
 *
 * @example cn("p-4 text-sm", isActive && "text-blue-600", "text-sm")
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------------------
// Currency & Formatting
// ---------------------------------------------------------------------------

/**
 * Formats a number as Indonesian Rupiah currency.
 * Uses the `id-ID` locale so thousand separators use periods (.), not commas.
 *
 * @example formatRupiah(3000000) → "Rp 3.000.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a Date to a long Indonesian date string.
 *
 * @example formatDate(new Date("2024-11-01")) → "1 November 2024"
 */
export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  }).format(new Date(date));
}

/**
 * Returns a human-readable relative time string in Indonesian.
 *
 * @example formatRelativeTime(new Date(Date.now() - 3600000)) → "1 jam lalu"
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffSecs < 60) return "Baru saja";
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffWeeks < 4) return `${diffWeeks} minggu lalu`;
  if (diffMonths < 12) return `${diffMonths} bulan lalu`;
  return formatDate(d);
}

// ---------------------------------------------------------------------------
// Duration
// ---------------------------------------------------------------------------

/**
 * Converts a duration in minutes to a human-readable Indonesian string.
 *
 * @example formatDuration(90)  → "1 jam 30 menit"
 * @example formatDuration(45)  → "45 menit"
 * @example formatDuration(120) → "2 jam"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} menit`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) return `${hours} jam`;
  return `${hours} jam ${remainingMinutes} menit`;
}

// ---------------------------------------------------------------------------
// String Utilities
// ---------------------------------------------------------------------------

/**
 * Converts a string to a URL-safe slug.
 * Handles Indonesian characters and special characters gracefully.
 *
 * @example slugify("AI & Web Development!") → "ai-web-development"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[àáâãäå]/g, "a")
    .replace(/[èéêë]/g, "e")
    .replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o")
    .replace(/[ùúûü]/g, "u")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Truncates a string to the specified maximum length, adding an ellipsis.
 * Trims trailing whitespace before adding the ellipsis for clean output.
 *
 * @example truncate("Hello world this is long", 10) → "Hello worl..."
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "...";
}

// ---------------------------------------------------------------------------
// Progress & Calculation
// ---------------------------------------------------------------------------

/**
 * Calculates a completion percentage clamped to [0, 100].
 * Returns 0 when total is 0 to avoid division by zero.
 *
 * @example calculateProgress(3, 10) → 30
 */
export function calculateProgress(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

/**
 * Calculates the discounted price given a percentage discount.
 *
 * @param originalPrice - Original price in Rupiah
 * @param discountPercent - Discount percentage (0–100)
 * @returns Discounted price, rounded to nearest integer Rupiah
 */
export function applyDiscount(originalPrice: number, discountPercent: number): number {
  const discount = Math.min(100, Math.max(0, discountPercent));
  return Math.round(originalPrice * (1 - discount / 100));
}

// ---------------------------------------------------------------------------
// ID Generation
// ---------------------------------------------------------------------------

/**
 * Generates a unique order ID with an optional prefix.
 * Uses timestamp + random suffix to minimise collisions.
 *
 * @example generateOrderId("AH") → "AH-1731234567890-A3F2"
 */
export function generateOrderId(prefix = "AH"): string {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${Date.now()}-${random}`;
}

// ---------------------------------------------------------------------------
// Validation Helpers
// ---------------------------------------------------------------------------

/**
 * Checks whether a string is a valid email address.
 * Uses a practical regex that catches most malformed addresses.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Checks whether a password meets AcademyHub strength requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 */
export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}
