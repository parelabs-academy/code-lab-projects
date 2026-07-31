/**
 * Points System Constants
 *
 * Defines all point reward values and redemption tiers used by the
 * AcademyHub gamification system. Centralizing these values ensures
 * consistency between the UI display, server actions, and seed data.
 */

// ---------------------------------------------------------------------------
// Point Rewards
// ---------------------------------------------------------------------------

/**
 * Points awarded to users for completing specific actions.
 * All values are in whole points (no fractions).
 */
export const POINT_REWARDS = {
  /** Awarded each time a lesson is marked as completed */
  LESSON_COMPLETED: 10,
  /** Awarded for passing a quiz (score >= passing threshold) */
  QUIZ_PASSED: 25,
  /** Awarded when all lessons in a course are completed */
  COURSE_COMPLETED: 100,
  /** One-time bonus for a user's very first course enrollment */
  FIRST_ENROLLMENT: 50,
  /** Awarded when a student fills in their full profile */
  PROFILE_COMPLETED: 20,
} as const;

/** Type-safe key for referencing reward types */
export type PointRewardKey = keyof typeof POINT_REWARDS;

// ---------------------------------------------------------------------------
// Redemption Tiers
// ---------------------------------------------------------------------------

/**
 * Discount tiers available when redeeming points during checkout.
 * Points are deducted from the user's balance and a discount is applied
 * to the course price before the Midtrans transaction is created.
 */
export const POINT_REDEMPTION = {
  /** 100 points → 5% discount on the total price */
  DISCOUNT_5_PERCENT: 100,
  /** 200 points → 10% discount on the total price */
  DISCOUNT_10_PERCENT: 200,
  /** 300 points → 15% discount on the total price */
  DISCOUNT_15_PERCENT: 300,
} as const;

/**
 * Human-readable redemption tier options for UI rendering.
 * Ordered from lowest to highest discount.
 */
export const REDEMPTION_TIERS = [
  {
    pointsRequired: POINT_REDEMPTION.DISCOUNT_5_PERCENT,
    discountPercent: 5,
    label: "Hemat 5%",
    description: "Tukarkan 100 poin untuk diskon 5%",
  },
  {
    pointsRequired: POINT_REDEMPTION.DISCOUNT_10_PERCENT,
    discountPercent: 10,
    label: "Hemat 10%",
    description: "Tukarkan 200 poin untuk diskon 10%",
  },
  {
    pointsRequired: POINT_REDEMPTION.DISCOUNT_15_PERCENT,
    discountPercent: 15,
    label: "Hemat 15%",
    description: "Tukarkan 300 poin untuk diskon 15%",
  },
] as const;

// ---------------------------------------------------------------------------
// Quiz Configuration
// ---------------------------------------------------------------------------

/** Minimum percentage score to pass a quiz and earn QUIZ_PASSED points */
export const QUIZ_PASSING_SCORE_PERCENT = 60;

/** Number of questions generated per quiz */
export const QUIZ_QUESTION_COUNT = 5;
